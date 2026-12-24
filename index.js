// ModBot: comando /rules + puente con Roblox (registros y solicitudes de ban)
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
    "**Sigue las indicaciones de los moderadores.** Por favor **usa solo inglés**, evita el formato excesivo en conversaciones casuales y detén las conversaciones para que los moderadores puedan intervenir cuando lo pidan.",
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
    "**Reporta a los Bloxburgers que rompan las reglas** usando **#❗discord-reports** o ejecutando el comando /report.",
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

// ── Discord ──
client.on("interactionCreate", async (i) => {
  try {
    if (i.isChatInputCommand() && i.commandName === "rules") {
      if (!i.memberPermissions?.has("Administrator")) return await i.reply({ content: "Solo administradores.", ephemeral: true });
      await i.deferReply({ ephemeral: true });
      await enviarReglas(await client.channels.fetch(CANAL_REGLAS));
      return await i.editReply(`Reglas publicadas en <#${CANAL_REGLAS}>.`);
    }
    if (!i.isButton()) return;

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
  // .set() reemplaza la lista: borra todos los comandos viejos y deja solo /rules
  await client.application.commands.set([]).catch(console.error);
  for (const guild of client.guilds.cache.values()) {
    await guild.commands.set([
      { name: "rules", description: "Publica las reglas del servidor", default_member_permissions: "8" },
    ]).catch(console.error);
  }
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

// ── Conexión (con diagnóstico) ──
client.on("error", (e) => console.error("[Discord]", e));
client.on("shardDisconnect", (e) => console.error("[Desconectado] código", e.code));
fetch("https://discord.com/api/v10/gateway/bot", { headers: { Authorization: `Bot ${env.DISCORD_TOKEN}` } })
  .then((r) => console.log("[Prueba Discord] estado", r.status))
  .catch((e) => console.error("[Prueba Discord]", e.message));
client.login(env.DISCORD_TOKEN).catch((e) => console.error("[Login]", e));
