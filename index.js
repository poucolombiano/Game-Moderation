// ModBot: moderación de Discord + puente con Roblox (registros y solicitudes de ban)
const express = require("express");
const fs = require("fs");
const path = require("path");
const {
  Client, Events, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, escapeMarkdown,
  AttachmentBuilder, ContainerBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, TextDisplayBuilder, MessageFlags,
} = require("discord.js");

const env = process.env;
for (const n of ["DISCORD_TOKEN", "ROBLOX_API_KEY", "ROBLOX_UNIVERSE_ID", "CANAL_SOLICITUDES", "CANAL_REGISTRO", "SHARED_SECRET"]) {
  if (!env[n]) { console.error(`Falta la variable de entorno ${n}`); process.exit(1); }
}

const CANAL_REGLAS = "1585658709374271552";
const CANAL_LOG_MOD = "1585706494941462619";
const CANALES_CIERRE = ["1585658709520949264", "1585658709520949265"];
const LINK_CONTACTO = "https://discord.com/channels/1585658708661244017/1585658709374271556";

const ROL_MOD = "1585658708837408910";
const ROL_ADMIN = "1585658708837408913";
const ROL_OWNER = "1585658708837408916";
const STAFF = [ROL_MOD, ROL_ADMIN, ROL_OWNER];
const ALTOS = [ROL_ADMIN, ROL_OWNER];

const ROLES = (env.ROLES_APROBADORES || "").split(",").map((s) => s.trim()).filter(Boolean);
const CANAL_ACCIONES = env.CANAL_ACCIONES || "1560847732753702973";
const CANAL_CHAT = env.CANAL_CHAT || "1560851695565672458";
const ROL_REVISION = env.ROL_REVISION || "1460341508577427732";
const ROL_ALERTA = env.ROL_ALERTA || "1562872203928670228";

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const enviar = async (id, msg) => (await client.channels.fetch(id)).send(msg);
const blanco = () => new EmbedBuilder().setColor(0xffffff);
const oculto = MessageFlags.Ephemeral;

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
async function dsGet(store, key, porDefecto) {
  const r = await rbx(dsUrl(store, key));
  if (r.status === 404) return porDefecto;
  if (!r.ok) throw new Error(`DataStore ${r.status}: ${await r.text()}`);
  return r.json();
}
async function dsSet(store, key, value) {
  const r = await rbx(dsUrl(store, key), { method: "POST", body: JSON.stringify(value) });
  if (!r.ok) throw new Error(`DataStore ${r.status}: ${await r.text()}`);
}
async function anotar(userId, evento) {
  try {
    const lista = await dsGet("ModHistory_v1", userId, []);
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

// ── Puntos e historial de Discord ──
const STORE_PUNTOS = "DiscordPoints_v1";
const STORE_CASOS = "DiscordHistory_v1";
const PUNTOS_BAN = 20;
// puntos necesarios -> minutos de mute
const SANCIONES = [[3, 10], [6, 20], [9, 180], [12, 240], [15, 300], [18, 360]];
const MAX_MUTE = 28 * 24 * 60;

const leerPuntos = async (userId) => Number(await dsGet(STORE_PUNTOS, userId, 0)) || 0;
const leerCasos = (userId) => dsGet(STORE_CASOS, userId, []);

async function guardarCaso(userId, tipo, razon, mod, puntos = 0) {
  const casos = await leerCasos(userId);
  const id = Date.now().toString(36);
  casos.push({ id, ts: Date.now(), tipo, razon, modId: mod.id, mod: mod.username, puntos });
  await dsSet(STORE_CASOS, userId, casos.slice(-200));
  return id;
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

const textoPuntos = (n) => (n === 1 ? "1 punto" : `${n} puntos`);

// ── Roles de muteados ──
const ROL_MUTE = "1585658708833079382";
const STORE_MUTES = "DiscordMutes_v1";
let mutes = null; // { userId: { guildId, roles } }
let guardado = Promise.resolve();

async function cargarMutes() {
  if (mutes) return mutes;
  const datos = await dsGet(STORE_MUTES, "activos", {});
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

async function devolverRoles(miembro) {
  await cargarMutes();
  const dato = mutes[miembro.id];
  const actuales = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && r.id !== ROL_MUTE);
  const devolver = (dato?.roles || []).filter((id) => miembro.guild.roles.cache.get(id)?.editable);
  await miembro.roles.set([...new Set([...actuales.keys(), ...devolver])]);
  await olvidarMute(miembro.id);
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
      await devolverRoles(miembro);
    }).catch((e) => console.error("[Mutes]", e.message));
  }
}

// Nunca acorta un mute que ya esté activo
async function silenciar(miembro, minutos, motivo) {
  const hasta = Math.max(Date.now() + minutos * 60000, miembro.communicationDisabledUntilTimestamp || 0);
  await miembro.disableCommunicationUntil(hasta, motivo.slice(0, 500));
  await quitarRoles(miembro).catch((e) => console.error("[Roles]", e.message));
}

// ── Avisos ──
const mandarDM = (usuario, content) =>
  usuario.send({ content, allowedMentions: { parse: [] } }).then(() => true).catch(() => false);

// Registro en el canal de logs, etiquetando a Admin y Owner
function registrar(i, titulo, campos) {
  return enviar(CANAL_LOG_MOD, {
    content: ALTOS.map((id) => `<@&${id}>`).join(" "),
    embeds: [blanco().setTitle(titulo).addFields(
      ...campos.map(([name, value]) => ({ name, value: String(value).slice(0, 1024) })),
      { name: "Staff", value: `<@${i.user.id}> (${i.user.username})` },
      { name: "Usado en", value: `<#${i.channelId}>` }
    ).setTimestamp()],
    allowedMentions: { roles: ALTOS },
  }).then(() => true).catch((e) => { console.error("[Log]", e.message); return false; });
}

const datosUsuario = (u) => `<@${u.id}> (${u.username}, ${u.id})`;

async function terminar(i, mensaje, registrado, extra = "") {
  await i.editReply({
    content: `${mensaje}${extra}${registrado ? "" : "\n⚠️ No se pudo enviar el registro."}`,
    allowedMentions: { parse: [] },
  });
}

// Revisa que el staff pueda actuar sobre ese usuario
function problema(i, usuario, miembro) {
  if (usuario.id === i.user.id || usuario.bot) return "No puedes moderar a ese usuario.";
  if (miembro && i.guild.ownerId !== i.user.id && miembro.roles.highest.position >= i.member.roles.highest.position)
    return "Ese usuario tiene un rol igual o superior al tuyo.";
  return null;
}

// ── /warn /mute /ban ──
async function sancionar(i) {
  const tipo = i.commandName;
  const usuario = i.options.getUser("username", true);
  const reason = i.options.getString("reason", true).slice(0, 900);
  const miembro = await i.guild.members.fetch(usuario.id).catch(() => null);

  const error = problema(i, usuario, miembro);
  if (error) return i.editReply(error);
  if (!miembro && tipo !== "ban") return i.editReply("Ese usuario no está en el servidor.");
  if (miembro && (tipo === "ban" ? !miembro.bannable : !miembro.moderatable))
    return i.editReply("No puedo moderar a ese usuario. Revisa la posición y los permisos de mi rol.");

  let minutos = 0;
  if (tipo === "mute") {
    minutos = leerDuracion(i.options.getString("time", true));
    if (!minutos) return i.editReply("Tiempo inválido. Usa 10m, 2h o 1d (máximo 28d).");
  }

  await enCola(usuario.id, async () => {
    const sumados = { warn: 1, mute: 2, ban: 0 }[tipo];
    const acciones = [];
    let total = null;
    let autoMute = 0;
    let autoBan = false;
    let dm = false;

    if (tipo === "mute") {
      await silenciar(miembro, minutos, reason);
      acciones.push(`Mute ${formatoDuracion(minutos)}`);
    }

    try {
      const antes = await leerPuntos(usuario.id);
      total = antes + sumados;
      if (sumados) {
        await dsSet(STORE_PUNTOS, usuario.id, total);
        if (total >= PUNTOS_BAN) autoBan = true;
        else autoMute = SANCIONES.filter(([p]) => antes < p && total >= p).pop()?.[1] || 0;
      }
    } catch (e) {
      console.error("[Puntos]", e.message);
      acciones.push("ERROR: revisa puntos y sanción a mano");
    }

    const aviso = (lineas) => `🔹 **Aviso de moderación de ${i.guild.name}**\n${lineas}\n**Razón:** ${reason}\n-# Si crees que es un error, contáctanos: ${LINK_CONTACTO}`;
    const estado = total === null ? "" : `\nPuntos totales: **${total}**`;

    if (tipo === "ban" || autoBan) {
      // El DM va antes del ban: después ya no se puede enviar
      dm = await mandarDM(usuario, aviso(`Has sido **baneado**.${estado}`));
      await i.guild.members.ban(usuario.id, { reason: `${reason} | by ${i.user.tag}`.slice(0, 500) });
      acciones.push(autoBan ? `Ban (${PUNTOS_BAN} puntos)` : "Ban");
      await olvidarMute(usuario.id).catch((e) => console.error("[Mutes]", e.message));
    } else {
      if (autoMute) {
        try {
          await silenciar(miembro, autoMute, `Reached ${total} points`);
          acciones.push(`Mute automático ${formatoDuracion(autoMute)}`);
        } catch (e) {
          console.error("[Mute]", e.message);
          acciones.push("ERROR: aplica el mute automático a mano");
          autoMute = 0;
        }
      }
      const lineas = [tipo === "mute" ? `Has sido **silenciado** por ${formatoDuracion(minutos)}.` : "Has recibido una **advertencia**."];
      if (autoMute) lineas.push(`Por acumular puntos tienes un mute de ${formatoDuracion(autoMute)}.`);
      dm = await mandarDM(usuario, aviso(lineas.join("\n") + `\nPuntos sumados: **${sumados}**${estado}`));
    }

    const casoId = await guardarCaso(usuario.id, tipo === "mute" ? `mute ${formatoDuracion(minutos)}` : tipo, reason, i.user, sumados)
      .catch((e) => { console.error("[Casos]", e.message); return "sin guardar"; });

    const publico =
      tipo === "ban" ? `🔨 <@${usuario.id}> ha sido baneado.`
      : `${sumados === 1 ? "Se ha añadido 1 punto" : `Se han añadido ${sumados} puntos`} a <@${usuario.id}>.` +
        (autoBan ? " Ha sido baneado por acumulación de puntos." : "");
    await i.channel.send({ content: publico, allowedMentions: { parse: [] } }).catch((e) => console.error("[Publico]", e.message));

    const resumen = acciones.join(" + ") || "Advertencia";
    const registrado = await registrar(i, `/${tipo}`, [
      ["Usuario", datosUsuario(usuario)], ["Acción", resumen], ["Razón", reason],
      ["Puntos", total === null ? "Desconocido" : `+${sumados} (total: ${total})`],
      ["Caso", casoId], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ]);
    await terminar(i, `${resumen} → <@${usuario.id}>.`, registrado, dm ? "" : " (No recibió el DM.)");
  });
}

// ── /unwarn ──
async function unwarn(i) {
  const usuario = i.options.getUser("username", true);
  const cantidad = i.options.getInteger("amount", true);
  const reason = i.options.getString("reason") || "Sin especificar";
  await enCola(usuario.id, async () => {
    const antes = await leerPuntos(usuario.id);
    const quitados = Math.min(cantidad, antes);
    if (!quitados) return i.editReply("Ese usuario no tiene puntos.");
    const total = antes - quitados;
    await dsSet(STORE_PUNTOS, usuario.id, total);
    await guardarCaso(usuario.id, "unwarn", reason, i.user, -quitados).catch((e) => console.error("[Casos]", e.message));

    const dm = await mandarDM(usuario, `🔹 Se te han quitado **${textoPuntos(quitados)}** en ${i.guild.name}. Ahora tienes **${total}**.`);
    const publico = `${quitados === 1 ? "Se ha quitado 1 punto" : `Se han quitado ${quitados} puntos`} a <@${usuario.id}>.`;
    await i.channel.send({ content: publico, allowedMentions: { parse: [] } }).catch((e) => console.error("[Publico]", e.message));

    const registrado = await registrar(i, "/unwarn", [
      ["Usuario", datosUsuario(usuario)], ["Puntos", `-${quitados} (total: ${total})`],
      ["Razón", reason], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ]);
    await terminar(i, publico, registrado, dm ? "" : " (No recibió el DM.)");
  });
}

// ── /unmute /unban ──
async function unmute(i) {
  const usuario = i.options.getUser("username", true);
  const miembro = await i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null);
  if (!miembro) return i.editReply("Ese usuario no está en el servidor.");
  const error = problema(i, usuario, miembro);
  if (error) return i.editReply(error);
  if (!miembro.moderatable) return i.editReply("No puedo moderar a ese usuario.");

  await enCola(usuario.id, async () => {
    await miembro.disableCommunicationUntil(null, `Unmute by ${i.user.tag}`);
    await devolverRoles(miembro);
    await guardarCaso(usuario.id, "unmute", "N/A", i.user).catch((e) => console.error("[Casos]", e.message));
    const registrado = await registrar(i, "/unmute", [["Usuario", datosUsuario(usuario)]]);
    await terminar(i, `Mute retirado a <@${usuario.id}>.`, registrado);
  });
}

async function unban(i) {
  const usuario = i.options.getUser("username", true);
  const reason = i.options.getString("reason", true).slice(0, 900);
  const ban = await i.guild.bans.fetch(usuario.id).catch(() => null);
  if (!ban) return i.editReply("Ese usuario no está baneado.");

  await enCola(usuario.id, async () => {
    await i.guild.bans.remove(usuario.id, `${reason} | by ${i.user.tag}`.slice(0, 500));
    await guardarCaso(usuario.id, "unban", reason, i.user).catch((e) => console.error("[Casos]", e.message));
    const puntos = await leerPuntos(usuario.id).catch(() => 0);
    const registrado = await registrar(i, "/unban", [["Usuario", datosUsuario(usuario)], ["Razón", reason]]);
    const alerta = puntos >= PUNTOS_BAN - 1 ? ` Tiene ${puntos} puntos: usa /unwarn o el próximo warn lo volverá a banear.` : "";
    await terminar(i, `<@${usuario.id}> fue desbaneado.`, registrado, alerta);
  });
}

// ── /whois /note /delcase ──
async function whois(i) {
  const usuario = i.options.getUser("username", true);
  const pagina = i.options.getInteger("page") || 1;
  const [miembro, puntos, casos, ban] = await Promise.all([
    i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null),
    leerPuntos(usuario.id),
    leerCasos(usuario.id),
    i.guild.bans.fetch(usuario.id).catch(() => null),
  ]);

  const fecha = (ms) => `<t:${Math.floor(ms / 1000)}:d>`;
  const paginas = Math.max(1, Math.ceil(casos.length / 8));
  const p = Math.min(pagina, paginas);
  const lista = [...casos].reverse().slice((p - 1) * 8, p * 8).map((c) =>
    `\`${c.id}\` **${c.tipo}** ${fecha(c.ts)} por <@${c.modId}>` +
    `${c.puntos ? ` (${c.puntos > 0 ? "+" : ""}${c.puntos})` : ""}\n> ${String(c.razon).replace(/\n/g, " ").slice(0, 200)}`);

  const muteado = miembro?.communicationDisabledUntilTimestamp > Date.now();
  const roles = miembro?.roles.cache.filter((r) => r.id !== i.guild.id).map((r) => `<@&${r.id}>`).join(" ");

  await i.editReply({
    embeds: [blanco()
      .setTitle(`${usuario.username} (${usuario.id})`)
      .setThumbnail(usuario.displayAvatarURL())
      .setDescription(lista.join("\n") || "Sin moderaciones registradas.")
      .addFields(
        { name: "Puntos", value: `${puntos}/${PUNTOS_BAN}`, inline: true },
        { name: "Estado", value: ban ? "Baneado" : muteado ? `Muteado hasta <t:${Math.floor(miembro.communicationDisabledUntilTimestamp / 1000)}:f>` : miembro ? "Activo" : "Fuera del servidor", inline: true },
        { name: "Cuenta creada", value: fecha(usuario.createdTimestamp), inline: true },
        { name: "Se unió", value: miembro?.joinedTimestamp ? fecha(miembro.joinedTimestamp) : "N/A", inline: true },
        { name: "Roles", value: (roles || "Ninguno").slice(0, 1024) }
      )
      .setFooter({ text: `Página ${p}/${paginas} · ${casos.length} registros` })],
    allowedMentions: { parse: [] },
  });
}

async function note(i) {
  const usuario = i.options.getUser("username", true);
  const nota = i.options.getString("text", true).slice(0, 900);
  await enCola(usuario.id, async () => {
    const id = await guardarCaso(usuario.id, "nota", nota, i.user);
    const registrado = await registrar(i, "/note", [["Usuario", datosUsuario(usuario)], ["Nota", nota], ["Caso", id]]);
    await terminar(i, `Nota guardada para <@${usuario.id}>.`, registrado);
  });
}

async function delcase(i) {
  const usuario = i.options.getUser("username", true);
  const id = i.options.getString("id", true).trim();
  await enCola(usuario.id, async () => {
    const casos = await leerCasos(usuario.id);
    const caso = casos.find((c) => c.id === id);
    if (!caso) return i.editReply("No encontré ese caso. Mira el ID en /whois.");

    let total = await leerPuntos(usuario.id);
    if (caso.puntos) {
      total = Math.max(0, total - caso.puntos);
      await dsSet(STORE_PUNTOS, usuario.id, total);
    }
    await dsSet(STORE_CASOS, usuario.id, casos.filter((c) => c !== caso));
    const registrado = await registrar(i, "/delcase", [
      ["Usuario", datosUsuario(usuario)], ["Caso borrado", `${caso.id} (${caso.tipo}) puesto por ${caso.mod}`],
      ["Razón original", caso.razon], ["Puntos ahora", total],
    ]);
    await terminar(i, `Caso ${caso.id} borrado. Puntos: ${total}.`, registrado);
  });
}

// ── /mensaje ──
async function mensaje(i) {
  const usuario = i.options.getUser("user", true);
  const contenido = i.options.getString("mensaje", true);
  if (usuario.bot) return i.editReply("No puedo escribirle a un bot.");

  const dm = await mandarDM(usuario,
    "🔹¡Mensaje de moderación!\n" +
    "-# Un miembro anonimo del equipo del Vecindario de pou te envia esto:\n\n" +
    `${contenido}\n\n` +
    `-# Este es un mensaje unico! si no se siente conforme o se siente inseguro, contactenos por medio de: ${LINK_CONTACTO}`);

  const registrado = await registrar(i, "/mensaje", [
    ["Para", datosUsuario(usuario)], ["Mensaje", contenido], ["DM", dm ? "Entregado" : "No se pudo entregar"],
  ]);
  await terminar(i, dm ? "Mensaje enviado." : "No se pudo enviar: tiene los DM cerrados o no comparte servidor.", registrado);
}

// ── /clear /slowmode /closeall /openall ──
async function clear(i) {
  const cantidad = i.options.getInteger("amount", true);
  const usuario = i.options.getUser("username");
  let objetivo = cantidad;
  if (usuario) {
    // Busca entre los últimos 100 mensajes del canal
    const recientes = await i.channel.messages.fetch({ limit: 100 });
    objetivo = [...recientes.filter((m) => m.author.id === usuario.id).values()].slice(0, cantidad);
  }
  // Discord no permite borrar en bloque mensajes de más de 14 días
  const borrados = await i.channel.bulkDelete(objetivo, true);
  const registrado = await registrar(i, "/clear", [
    ["Mensajes borrados", borrados.size], ["De", usuario ? datosUsuario(usuario) : "Cualquiera"],
  ]);
  await terminar(i, `Borrados ${borrados.size} mensajes.`, registrado);
}

async function slowmode(i) {
  const valor = i.options.getString("time", true).trim().toLowerCase();
  const partes = /^(\d+)\s*([smh])$/.exec(valor);
  const segundos = valor === "0" || valor === "off" ? 0 : partes ? Number(partes[1]) * { s: 1, m: 60, h: 3600 }[partes[2]] : -1;
  if (segundos < 0 || segundos > 21600) return i.editReply("Tiempo inválido. Usa off, 10s, 5m o 1h (máximo 6h).");

  await i.channel.setRateLimitPerUser(segundos, `by ${i.user.tag}`);
  const estado = segundos ? valor : "desactivado";
  const registrado = await registrar(i, "/slowmode", [["Slowmode", estado]]);
  await terminar(i, `Slowmode: ${estado}.`, registrado);
}

async function cambiarCanales(i) {
  const abrir = i.commandName === "openall";
  const resultados = [];
  for (const id of CANALES_CIERRE) {
    try {
      const canal = await i.guild.channels.fetch(id);
      await canal.permissionOverwrites.edit(i.guild.roles.everyone, { SendMessages: abrir }, { reason: `/${i.commandName} by ${i.user.tag}` });
      resultados.push(`✅ <#${id}>`);
    } catch (e) {
      console.error("[Canales]", e.message);
      resultados.push(`❌ <#${id}> (${e.message})`);
    }
  }
  const registrado = await registrar(i, `/${i.commandName}`, [
    ["Enviar mensajes (@everyone)", abrir ? "Sí" : "No"], ["Canales", resultados.join("\n")],
  ]);
  await terminar(i, resultados.join("\n"), registrado);
}

// ── Comandos ──
const opcion = (type, name, description, extra = {}) => ({ type, name, description, required: true, ...extra });
const USUARIO = opcion(6, "username", "Usuario");
const RAZON = opcion(3, "reason", "Razón");

const COMANDOS_MOD = {
  whois: { roles: STAFF, run: whois, description: "Información y moderaciones de un usuario",
    options: [USUARIO, opcion(4, "page", "Página del historial", { required: false, min_value: 1 })] },
  warn: { roles: STAFF, run: sancionar, description: "Advertir (+1 punto)", options: [USUARIO, RAZON] },
  mute: { roles: STAFF, run: sancionar, description: "Silenciar (+2 puntos)",
    options: [USUARIO, opcion(3, "time", "Ejemplo: 10m, 2h, 1d"), RAZON] },
  ban: { roles: STAFF, run: sancionar, description: "Banear", options: [USUARIO, RAZON] },
  unmute: { roles: STAFF, run: unmute, description: "Quitar un mute", options: [USUARIO] },
  unban: { roles: ALTOS, run: unban, description: "Desbanear", options: [USUARIO, RAZON] },
  unwarn: { roles: ALTOS, run: unwarn, description: "Quitar puntos",
    options: [USUARIO, opcion(4, "amount", "Puntos a quitar", { min_value: 1, max_value: 100 }), opcion(3, "reason", "Razón", { required: false })] },
  note: { roles: STAFF, run: note, description: "Nota interna sobre un usuario", options: [USUARIO, opcion(3, "text", "Nota")] },
  delcase: { roles: ALTOS, run: delcase, description: "Borrar un caso y sus puntos",
    options: [USUARIO, opcion(3, "id", "ID del caso (ver /whois)")] },
  mensaje: { roles: STAFF, run: mensaje, description: "Mensaje anónimo del staff por DM",
    options: [opcion(6, "user", "Usuario"), opcion(3, "mensaje", "Mensaje", { max_length: 1500 })] },
  clear: { roles: STAFF, run: clear, description: "Borrar mensajes de este canal",
    options: [opcion(4, "amount", "Cantidad (1-100)", { min_value: 1, max_value: 100 }), opcion(6, "username", "Solo de este usuario", { required: false })] },
  slowmode: { roles: STAFF, run: slowmode, description: "Modo lento en este canal", options: [opcion(3, "time", "off, 10s, 5m, 1h")] },
  closeall: { roles: ALTOS, run: cambiarCanales, description: "Cerrar los canales" },
  openall: { roles: ALTOS, run: cambiarCanales, description: "Abrir los canales" },
};

const COMANDOS = [
  { name: "rules", description: "Publica las reglas del servidor", default_member_permissions: "8" },
  { name: "moderations", description: "Publica la información de moderación", default_member_permissions: "8" },
  ...Object.entries(COMANDOS_MOD).map(([name, { description, options = [] }]) => ({
    name, description,
    // Discord exige las opciones obligatorias primero
    options: [...options].sort((a, b) => Number(b.required) - Number(a.required)),
  })),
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
    if (i.isChatInputCommand()) {
      if (i.commandName === "rules" || i.commandName === "moderations") {
        if (!i.memberPermissions?.has("Administrator")) return await i.reply({ content: "Solo administradores.", flags: oculto });
        await i.deferReply({ flags: oculto });
        if (i.commandName === "rules") await enviarReglas(await client.channels.fetch(CANAL_REGLAS));
        else await enviarModeracion(i.channel);
        return await i.editReply("Mensaje publicado.");
      }
      const comando = COMANDOS_MOD[i.commandName];
      if (!comando) return;
      if (!comando.roles.some((id) => i.member.roles.cache.has(id)))
        return await i.reply({ content: "No tienes permiso.", flags: oculto });
      await i.deferReply({ flags: oculto });
      return await comando.run(i);
    }

    if (!i.isButton()) return;
    if (i.customId === "mis_puntos") {
      await i.deferReply({ flags: oculto });
      const puntos = await leerPuntos(i.user.id);
      return await i.editReply(`Tienes **${puntos}** puntos. Con ${PUNTOS_BAN} se aplica un ban.`);
    }

    const tiene = (ids) => ids.some((id) => i.member.roles.cache.has(id));
    const [accion, userId] = i.customId.split(":");

    if (accion === "reviewed") {
      if (!tiene([ROL_REVISION, ...ROLES])) return await i.reply({ content: "No tienes permiso.", flags: oculto });
      return await i.update({ components: [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("reviewed_done").setLabel(`Reviewed by ${i.user.username}`)
          .setStyle(ButtonStyle.Success).setDisabled(true))] });
    }
    if (accion !== "approve" && accion !== "deny") return;
    if (!tiene(ROLES)) return await i.reply({ content: "No tienes permiso.", flags: oculto });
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
    const aviso = { content: "Error: " + e.message, flags: oculto };
    await (i.deferred || i.replied ? i.followUp(aviso) : i.reply(aviso)).catch(() => {});
  }
});

client.once(Events.ClientReady, async () => {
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
  req.get("x-secret") !== env.SHARED_SECRET ? res.status(401).json({ error: "no autorizado" }) : next()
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
