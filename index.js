// ModBot: comandos /rules /warn /mute /ban + puente con Roblox (registros y solicitudes de ban)
const express = require("express");
const fs = require("fs");
const path = require("path");
const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, escapeMarkdown,
  AttachmentBuilder, ContainerBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, TextDisplayBuilder, MessageFlags,
} = require("discord.js");

const env = process.env;
for (const n of ["DISCORD_TOKEN", "ROBLOX_API_KEY", "ROBLOX_UNIVERSE_ID", "CANAL_SOLICITUDES", "CANAL_REGISTRO"]) {
  if (!env[n]) { console.error(`Falta la variable de entorno ${n}`); process.exit(1); }
}

const CANAL_REGLAS = "1585658709374271552";
const ROLES = (env.ROLES_APROBADORES || "").split(",").map((s) => s.trim()).filter(Boolean);
const CANAL_ACCIONES = env.CANAL_ACCIONES || "1560847732753702973";
const CANAL_CHAT = env.CANAL_CHAT || "1560851695565672458";
const ROL_REVISION = env.ROL_REVISION || "1460341508577427732";
const ROL_ALERTA = env.ROL_ALERTA || "1562872203928670228";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const enviar = async (id, msg) => (await client.channels.fetch(id)).send(msg);
const blanco = () => new EmbedBuilder().setColor(0xffffff);

// ── Reglas ──
const ABOUT = "<#1585658709374271553>";
const IMAGEN = path.join(__dirname, "reglas.png");

const texto = (t) => new TextDisplayBuilder().setContent(t);
const caja = (lineas) =>
  new ContainerBuilder()
    .setAccentColor(0x55acee)
    .addTextDisplayComponents(texto(lineas.map((l) => `- ${l}`).join("\n")));

const componentes = [
  new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL("attachment://reglas.png")),
  texto(
    "## 📃 Reglas del servidor\n" +
      "### Estas reglas existen para que el servidor sea seguro, organizado y agradable para todos. Al estar aquí, aceptas cumplirlas.\n" +
      "-# El staff puede moderar fuera de las reglas listadas si considera que tu acción afecta negativamente a nuestro servidor."
  ),
  texto("### 🔹 Cultiva una comunidad *acogedora*"),
  caja([
    "**Trata a los usuarios como quieres que te traten.** No hagas comentarios irrespetuosos, discriminatorios o de odio hacia otros Bloxburgers.",
    "**No amenaces a otros usuarios.** Esto incluye doxxear, intimidar, suplantar o causar incomodidad intencionalmente a otros Bloxburgers.",
    "**Sigue las indicaciones de los moderadores.** Por favor **usa solo español**, evita el formato excesivo en conversaciones casuales y detén las conversaciones para que los moderadores puedan intervenir cuando lo pidan.",
    "**Guárdate el drama.** Las discusiones o peleas que ocurran fuera de nuestro servidor no necesitan llegar a este.",
  ]),
  texto("### 🔹 Mantén las conversaciones apropiadas"),
  caja([
    "**¡Mantenlo limpio!** Nuestro servidor es un entorno PG; no se tolerará ninguna forma de groserías, contenido NSFW, inapropiado o ilegal. Esto puede incluir el contenido que se muestra en tu perfil del servidor en ciertos casos.",
    `**Usa el canal más apropiado** para tu conversación. Revisa las descripciones de los canales o ${ABOUT} si no sabes dónde debe ir algo.`,
    "**No hables de temas controversiales.** Este servidor busca crear una comunidad en torno a Welcome to Bloxburg; temas como política, religión u otros asuntos controversiales no son para este servidor.",
    "Si una conversación se vuelve **acalorada o conflictiva, el staff puede redirigirla o terminarla**. Las interrupciones continuas llevarán a una advertencia o un silencio (mute).",
    "**No te promociones ni promociones plataformas externas** a menos que tengas permiso explícito.",
    "**No mendigues** objetos del juego, dinero, Nitro, beneficios o trato especial.",
  ]),
  texto("### 🔹 Protege tu seguridad"),
  caja([
    "**No compartas ni pidas información personal,** incluyendo fotos, nombres completos, direcciones, números de teléfono, correos, etc.",
    "**Las amenazas de hacerte daño o dañar a otros se toman en serio** y pueden resultar en un reporte a las autoridades correspondientes.",
    "**Reporta a los Bloxburgers que rompan las reglas** usando <#1585658709374271556> o ejecutando el comando /report.",
    "**Los mensajes privados están fuera de nuestro control** y deben reportarse directamente a Discord. Sin embargo, los problemas graves como discurso de odio, amenazas, acoso o temas de seguridad aún pueden resultar en moderación si nos los reportas.",
  ]),
];

async function enviarReglas(canal) {
  if (!fs.existsSync(IMAGEN)) throw new Error("Falta el archivo reglas.png junto a index.js");
  await canal.send({
    components: componentes,
    files: [new AttachmentBuilder(IMAGEN, { name: "reglas.png" })],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] },
  });
}

// ── Roblox ──
const U = env.ROBLOX_UNIVERSE_ID;
const DS = `https://apis.roblox.com/datastores/v1/universes/${U}/standard-datastores/datastore/entries/entry`;
async function rbx(url, opts = {}) {
  return fetch(url, { ...opts, headers: { "x-api-key": env.ROBLOX_API_KEY, "content-type": "application/json" } });
}
const dsUrl = (store, key) => `${DS}?datastoreName=${store}&entryKey=${key}`;
async function dsSet(store, key, value) {
  const r = await rbx(dsUrl(store, key), { method: "POST", body: JSON.stringify(value) });
  if (!r.ok) throw new Error(`DataStore ${r.status}: ${await r.text()}`);
}
async function anotar(userId, evento) {
  try {
    const r = await rbx(dsUrl("ModHistory_v1", userId));
    if (!r.ok && r.status !== 404) throw new Error(`DataStore ${r.status}`);
    const lista = r.ok ? await r.json() : [];
    lista.push({ ts: Date.now(), ...evento });
    await dsSet("ModHistory_v1", userId, lista.slice(-500));
  } catch (e) { console.error("[Hist]", e.message); }
}
async function registroBan(titulo, userId, username, reason, admin) {
  await enviar(env.CANAL_REGISTRO, {
    embeds: [blanco().setTitle(titulo).setDescription(`**${username}** (${userId})`)
      .addFields({ name: "Reason", value: String(reason || "N/A").slice(0, 1000) }, { name: "Administrator", value: admin })
      .setTimestamp()],
  });
}

// ── Puntos ──
const CANAL_LOG_MOD = "1585658709886111964";
const ROLES_MOD = ["1585658708837408913", "1585658708837408916", "1585658708837408910", "1585658708837408909"];
const STORE_PUNTOS = "DiscordPoints_v1";
const PUNTOS_BAN = 20;
// puntos necesarios -> minutos de mute
const SANCIONES = [[3, 10], [6, 20], [9, 180], [12, 240], [15, 300], [18, 360]];
const MAX_MUTE = 28 * 24 * 60;

async function leerPuntos(userId) {
  const r = await rbx(dsUrl(STORE_PUNTOS, userId));
  if (r.status === 404) return 0;
  if (!r.ok) throw new Error(`DataStore ${r.status}: ${await r.text()}`);
  return Number(await r.json()) || 0;
}

// Evita que dos comandos al mismo usuario se pisen
const colas = new Map();
function enCola(userId, tarea) {
  const turno = (colas.get(userId) || Promise.resolve()).catch(() => {}).then(tarea);
  colas.set(userId, turno);
  return turno;
}

function leerDuracion(valor) {
  const partes = /^(\d+)\s*([mhd])$/i.exec(valor.trim());
  if (!partes) return null;
  const minutos = Number(partes[1]) * { m: 1, h: 60, d: 1440 }[partes[2].toLowerCase()];
  return minutos > 0 && minutos <= MAX_MUTE ? minutos : null;
}

const formatoDuracion = (min) =>
  min % 1440 === 0 ? `${min / 1440}d` : min % 60 === 0 ? `${min / 60}h` : `${min}m`;

// ── Roles de muteados ──
const ROL_MUTE = "1585658708833079382";
const STORE_MUTES = "DiscordMutes_v1";
let mutes = null; // { userId: { guildId, roles } }
let guardado = Promise.resolve();

async function cargarMutes() {
  if (mutes) return mutes;
  const r = await rbx(dsUrl(STORE_MUTES, "activos"));
  if (!r.ok && r.status !== 404) throw new Error(`DataStore ${r.status}`);
  const datos = r.ok ? await r.json() : {};
  mutes = mutes || datos;
  return mutes;
}

function guardarMutes() {
  guardado = guardado.catch(() => {}).then(() => dsSet(STORE_MUTES, "activos", mutes));
  return guardado;
}

async function quitarRoles(miembro) {
  await cargarMutes();
  // Solo se quitan los roles que el bot puede manejar (no Booster, roles de bots ni superiores al suyo)
  const quitables = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && r.id !== ROL_MUTE && r.editable);
  const previos = mutes[miembro.id]?.roles || [];
  mutes[miembro.id] = { guildId: miembro.guild.id, roles: [...new Set([...previos, ...quitables.keys()])] };
  await guardarMutes(); // primero se guardan, después se quitan

  const fijos = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && !r.editable);
  await miembro.roles.set([...new Set([...fijos.keys(), ROL_MUTE])]);
}

async function olvidarMute(userId) {
  await cargarMutes();
  if (!mutes[userId]) return;
  delete mutes[userId];
  await guardarMutes();
}

// Devuelve los roles cuando el mute termina (o si alguien lo quita a mano)
async function revisarMutes() {
  await cargarMutes();
  for (const userId of Object.keys(mutes)) {
    await enCola(userId, async () => {
      const dato = mutes[userId];
      if (!dato) return;
      const guild = await client.guilds.fetch(dato.guildId);
      const miembro = await guild.members.fetch({ user: userId, force: true }).catch(() => null);
      if (!miembro || miembro.communicationDisabledUntilTimestamp > Date.now()) return;

      const actuales = miembro.roles.cache.filter((r) => r.id !== guild.id && r.id !== ROL_MUTE);
      const devolver = dato.roles.filter((id) => guild.roles.cache.get(id)?.editable);
      await miembro.roles.set([...new Set([...actuales.keys(), ...devolver])]);
      await olvidarMute(userId);
    }).catch((e) => console.error("[Mutes]", e.message));
  }
}

// Nunca acorta un mute que ya esté activo
async function silenciar(miembro, minutos, motivo) {
  const hasta = Math.max(Date.now() + minutos * 60000, miembro.communicationDisabledUntilTimestamp || 0);
  await miembro.disableCommunicationUntil(hasta, motivo.slice(0, 500));
  await quitarRoles(miembro).catch((e) => console.error("[Roles]", e.message));
}

async function moderar(i) {
  if (!ROLES_MOD.some((id) => i.member.roles.cache.has(id)))
    return i.reply({ content: "You don't have permission.", flags: MessageFlags.Ephemeral });
  await i.deferReply({ flags: MessageFlags.Ephemeral });

  const comando = i.commandName;
  const usuario = i.options.getUser("username", true);
  const reason = i.options.getString("reason", true).slice(0, 1000);
  const miembro = await i.guild.members.fetch(usuario.id).catch(() => null);

  if (usuario.id === i.user.id || usuario.bot) return i.editReply("You can't moderate that user.");
  if (!miembro && comando !== "ban") return i.editReply("That user is not in the server.");
  if (miembro && i.guild.ownerId !== i.user.id && miembro.roles.highest.position >= i.member.roles.highest.position)
    return i.editReply("That user has an equal or higher role than you.");
  if (miembro && (comando === "ban" ? !miembro.bannable : !miembro.moderatable))
    return i.editReply("I can't moderate that user. Check my role position and permissions.");

  let minutos = 0;
  if (comando === "mute") {
    minutos = leerDuracion(i.options.getString("time", true));
    if (!minutos) return i.editReply("Invalid time. Use 10m, 2h or 1d (max 28d).");
  }

  await enCola(usuario.id, async () => {
    const acciones = [];
    let sumados = 0;
    let total = null;

    if (comando === "ban") {
      await i.guild.members.ban(usuario.id, { reason: `${reason} | by ${i.user.tag}`.slice(0, 500) });
      acciones.push("Ban");
      await olvidarMute(usuario.id).catch((e) => console.error("[Mutes]", e.message));
      total = await leerPuntos(usuario.id).catch(() => null);
    } else {
      if (comando === "mute") {
        await silenciar(miembro, minutos, reason);
        acciones.push(`Mute ${formatoDuracion(minutos)}`);
      }
      sumados = comando === "mute" ? 2 : 1;
      try {
        const antes = await leerPuntos(usuario.id);
        total = antes + sumados;
        await dsSet(STORE_PUNTOS, usuario.id, total);

        if (total >= PUNTOS_BAN) {
          await i.guild.members.ban(usuario.id, { reason: `Reached ${total} points` });
          acciones.push("Ban (20 points)");
          await olvidarMute(usuario.id).catch((e) => console.error("[Mutes]", e.message));
        } else {
          const alcanzada = SANCIONES.filter(([p]) => antes < p && total >= p).pop();
          if (alcanzada) {
            await silenciar(miembro, alcanzada[1], `Reached ${total} points`);
            acciones.push(`Auto mute ${formatoDuracion(alcanzada[1])}`);
          }
        }
      } catch (e) {
        console.error("[Puntos]", e.message);
        acciones.push("ERROR: check points and sanction manually");
      }
    }

    const resumen = acciones.join(" + ") || "Warning";
    const puntos = total === null ? "Unknown" : `+${sumados} (total: ${total})`;
    const registrado = await enviar(CANAL_LOG_MOD, {
      embeds: [blanco().setTitle(`/${comando}`).addFields(
        { name: "User", value: `<@${usuario.id}> (${usuario.username}, ${usuario.id})` },
        { name: "Moderator", value: `<@${i.user.id}> (${i.user.username})` },
        { name: "Reason", value: reason },
        { name: "Points", value: puntos, inline: true },
        { name: "Action", value: resumen, inline: true },
        { name: "Used in", value: `<#${i.channelId}>`, inline: true }
      ).setTimestamp()],
      allowedMentions: { parse: [] },
    }).then(() => true).catch((e) => { console.error("[Log]", e.message); return false; });

    await i.editReply(`${resumen} → <@${usuario.id}>. Points: ${puntos}.${registrado ? "" : " (Could not send the log.)"}`);
  });
}

const opcion = (type, name, description) => ({ type, name, description, required: true });
const OPCION_USUARIO = opcion(6, "username", "User");
const OPCION_RAZON = opcion(3, "reason", "Reason");
const COMANDOS = [
  { name: "rules", description: "Publica las reglas del servidor", default_member_permissions: "8" },
  { name: "moderations", description: "Publica la información de moderación", default_member_permissions: "8" },
  { name: "warn", description: "Give 1 point to a user", options: [OPCION_USUARIO, OPCION_RAZON] },
  { name: "mute", description: "Mute a user (+2 points)",
    options: [OPCION_USUARIO, opcion(3, "time", "Example: 10m, 2h, 1d"), OPCION_RAZON] },
  { name: "ban", description: "Ban a user", options: [OPCION_USUARIO, OPCION_RAZON] },
];

// ── Moderación ──
const IMAGEN_MOD = path.join(__dirname, "moderations.png");

async function enviarModeracion(canal) {
  if (!fs.existsSync(IMAGEN_MOD)) throw new Error("Falta el archivo moderations.png junto a index.js");
  const sistema = new ContainerBuilder()
    .setAccentColor(0xda373c)
    .addTextDisplayComponents(texto(
      "Cuando recibes una infracción de moderación (advertencia, mute, etc.), se suman puntos a tu cuenta. Acumular puntos puede traer medidas de moderación adicionales.\n\n" +
      "**Cómo se ganan puntos**\nAdvertencia = 1 punto\nMute = 2 puntos\n\n" +
      "Las medidas aplicadas por llegar a un límite de puntos no suman puntos adicionales. Ten en cuenta que las faltas graves (como discurso de odio, amenazas, acoso o temas de seguridad) pueden saltarse pasos y terminar en un ban inmediato. El staff puede sumar puntos adicionales según la gravedad de tus acciones.\n\n" +
      "Mira tus puntos aquí abajo 👇"
    ))
    .addActionRowComponents(new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("mis_puntos").setLabel("Mis puntos").setEmoji("❗").setStyle(ButtonStyle.Danger)));

  await canal.send({
    components: [
      new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL("attachment://moderations.png")),
      texto(
        "## 🚫 Moderación y sanciones\n" +
        "Nuestro objetivo no es castigar a la gente, sino mantener el servidor funcionando sin problemas. El staff actuará cuando sea necesario para mantener una comunidad segura y organizada.\n\n" +
        "Las decisiones de moderación quedan a criterio del staff y pueden variar según la situación. En casos más graves, se puede actuar sin advertencia previa. Intentar evadir la moderación (por ejemplo, saliendo y volviendo a entrar) traerá más sanciones."
      ),
      texto("## ⚠️ Sistema de puntos"),
      sistema,
    ],
    files: [new AttachmentBuilder(IMAGEN_MOD, { name: "moderations.png" })],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] },
  });
}

// ── Discord ──
client.on("interactionCreate", async (i) => {
  try {
    if (i.isChatInputCommand() && i.commandName === "rules") {
      if (!i.memberPermissions?.has("Administrator")) return await i.reply({ content: "Solo administradores.", ephemeral: true });
      await i.deferReply({ ephemeral: true });
      await enviarReglas(await client.channels.fetch(CANAL_REGLAS));
      return await i.editReply(`Reglas publicadas en <#${CANAL_REGLAS}>.`);
    }
    if (i.isChatInputCommand() && ["warn", "mute", "ban"].includes(i.commandName)) return await moderar(i);
    if (i.isChatInputCommand() && i.commandName === "moderations") {
      if (!i.memberPermissions?.has("Administrator")) return await i.reply({ content: "Solo administradores.", flags: MessageFlags.Ephemeral });
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      await enviarModeracion(i.channel);
      return await i.editReply("Mensaje de moderación publicado.");
    }
    if (!i.isButton()) return;
    if (i.customId === "mis_puntos") {
      await i.deferReply({ flags: MessageFlags.Ephemeral });
      const puntos = await leerPuntos(i.user.id);
      return await i.editReply(`Tienes **${puntos}** puntos. Con ${PUNTOS_BAN} se aplica un ban.`);
    }

    const tiene = (ids) => ids.some((id) => i.member.roles.cache.has(id));
    const [accion, userId] = i.customId.split(":");

    if (accion === "reviewed") {
      if (!tiene([ROL_REVISION, ...ROLES])) return await i.reply({ content: "No tienes permiso.", ephemeral: true });
      return await i.update({ components: [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("reviewed_done").setLabel(`Reviewed by ${i.user.username}`)
          .setStyle(ButtonStyle.Success).setDisabled(true))] });
    }
    if (accion !== "approve" && accion !== "deny") return;
    if (!tiene(ROLES)) return await i.reply({ content: "No tienes permiso.", ephemeral: true });
    await i.deferUpdate();

    const original = i.message.embeds[0];
    const campo = (n) => original.fields.find((f) => f.name === n)?.value || "N/A";
    const aprobado = accion === "approve";
    if (aprobado) {
      const reason = campo("Reason");
      await dsSet("PermBans_v1", userId, { reason, bannedBy: campo("Requested by"), approvedBy: i.user.tag });
      const r = await rbx(`https://apis.roblox.com/messaging-service/v1/universes/${U}/topics/ModAction`, {
        method: "POST", body: JSON.stringify({ message: JSON.stringify({ action: "ban", userId: Number(userId), reason }) }),
      }).catch(() => null);
      if (!r?.ok) console.error("No se pudo avisar al juego (el ban sí quedó guardado)");
      await anotar(userId, { tipo: "ban", razon: reason, mod: i.user.tag, modId: i.user.id });
      await registroBan("User Banned.", userId, campo("Username"), reason, `<@${i.user.id}>`);
    }
    await i.editReply({
      embeds: [EmbedBuilder.from(original).setTitle(`Request Ban: ${aprobado ? "APPROVED" : "REJECTED"}`)
        .addFields({ name: aprobado ? "Approved by" : "Rejected by", value: `<@${i.user.id}>` })],
      components: [],
    });
  } catch (e) {
    console.error(e);
    const aviso = { content: "Error: " + e.message, ephemeral: true };
    await (i.deferred || i.replied ? i.followUp(aviso) : i.reply(aviso)).catch(() => {});
  }
});

client.once("ready", async () => {
  console.log(`Bot conectado como ${client.user.tag}`);
  // .set() reemplaza la lista de comandos por la de COMANDOS
  await client.application.commands.set([]).catch(console.error);
  for (const guild of client.guilds.cache.values()) {
    await guild.commands.set(COMANDOS).catch(console.error);
  }
  // Cada minuto revisa qué mutes ya terminaron
  setInterval(() => revisarMutes().catch((e) => console.error("[Mutes]", e.message)), 60 * 1000);
});

// ── Web (lo llama Roblox) ──
const app = express();
app.use(express.json());
app.get("/", (_q, res) => res.send("ModBot activo"));
app.use((req, res, next) =>
  env.SHARED_SECRET && req.get("x-secret") !== env.SHARED_SECRET ? res.status(401).json({ error: "no autorizado" }) : next()
);
const ruta = (url, fn) => app.post(url, async (req, res) => {
  try { await fn(req.body || {}); res.json({ ok: true }); }
  catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

ruta("/requestban", async ({ userId, username, reason, requestedBy, requestedById }) => {
  if (!Number.isInteger(userId) || !username) throw new Error("datos inválidos");
  await enviar(env.CANAL_SOLICITUDES, {
    content: ROLES.map((id) => `<@&${id}>`).join(" "),
    embeds: [blanco().setTitle("Request Ban").addFields(
      { name: "Username", value: String(username), inline: true },
      { name: "UserID", value: String(userId), inline: true },
      { name: "Reason", value: String(reason || "N/A").slice(0, 1000) },
      { name: "Requested by", value: `${requestedBy || "?"} (${requestedById || "?"})` }
    ).setTimestamp()],
    components: [new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(`approve:${userId}`).setLabel("Approve").setStyle(ButtonStyle.Success),
      new ButtonBuilder().setCustomId(`deny:${userId}`).setLabel("Disapprove").setStyle(ButtonStyle.Danger))],
    allowedMentions: { roles: ROLES },
  });
});

ruta("/log", async ({ type, userId, username, reason, admin, adminId }) => {
  if (type !== "ban" && type !== "unban") throw new Error("tipo inválido");
  if (Number.isInteger(userId)) await anotar(userId, { tipo: type, razon: reason || "N/A", mod: admin || "?", modId: adminId || null });
  await registroBan(type === "ban" ? "User Banned." : "User UnBanned.", userId, username, reason, `${admin || "?"} (${adminId || "?"}) [in-game]`);
});

ruta("/action", async ({ type, userId, username, reason, moderator, moderatorId }) => {
  const titulos = { kick: "Kick", serverban: "Server Ban", unserverban: "Server Unban", unban: "Unban", tp: "Teleport",
    level: "Level Changed", slot: "Slot Changed", tpall: "Teleport All", tpmove: "Teleport Player", shutdown: "Server Shutdown" };
  if (!titulos[type] || !Number.isInteger(userId)) throw new Error("datos inválidos");
  if (type === "kick" || type === "serverban") await anotar(userId, { tipo: type, razon: reason || "N/A", mod: moderator || "?", modId: moderatorId || null });
  const alerta = ["level", "slot", "tpall", "tpmove", "shutdown"].includes(type);
  const embed = blanco().setTitle(titulos[type]).setDescription(`**${username}** (${userId})`)
    .addFields({ name: "Moderator", value: `${moderator || "?"} (${moderatorId || "?"})` }).setTimestamp();
  if (alerta || (type !== "tp" && type !== "unserverban"))
    embed.addFields({ name: alerta ? "Details" : "Reason", value: String(reason || "N/A").slice(0, 1000) });
  const msg = { embeds: [embed] };
  if (alerta) Object.assign(msg, { content: `<@&${ROL_ALERTA}>`, allowedMentions: { roles: [ROL_ALERTA] } });
  else if (type !== "tp") Object.assign(msg, {
    content: `<@&${ROL_REVISION}>`, allowedMentions: { roles: [ROL_REVISION] },
    components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("reviewed").setLabel("Reviewed").setStyle(ButtonStyle.Success))],
  });
  await enviar(CANAL_ACCIONES, msg);
});

ruta("/chat", async ({ messages }) => {
  const lineas = (Array.isArray(messages) ? messages.slice(0, 100) : []).map((m) =>
    `**${escapeMarkdown(String(m.name || "?"))}** (${m.userId}) [Rank ${m.rank}]: ${escapeMarkdown(String(m.text || "").slice(0, 200))}`);
  let bloque = "";
  const mandar = () => bloque && enviar(CANAL_CHAT, { embeds: [blanco().setDescription(bloque)], allowedMentions: { parse: [] } });
  for (const l of lineas) {
    if (bloque.length + l.length > 3800) { await mandar(); bloque = ""; }
    bloque += l + "\n";
  }
  await mandar();
});

// El juego todavía llama estas rutas; se aceptan sin hacer nada
ruta("/online", async () => {});
ruta("/powers", async () => {});

app.listen(env.PORT || 3000, () => console.log("Servidor web listo"));

// ── Conexión ──
process.on("unhandledRejection", (e) => console.error("[Error]", e));
client.on("error", (e) => console.error("[Discord]", e));
client.on("shardDisconnect", (e) => console.error("[Desconectado] código", e.code));

function conectar() {
  client.login(env.DISCORD_TOKEN).catch((e) => {
    console.error("[Login]", e.message);
    setTimeout(conectar, 15 * 60 * 1000);
  });
}
conectar();
