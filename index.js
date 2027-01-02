// ModBot: moderación de Discord
const http = require("http");
const fs = require("fs");
const path = require("path");
const {
  Client, Events, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  AttachmentBuilder, StringSelectMenuBuilder, ContainerBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder, TextDisplayBuilder, MessageFlags,
  ModalBuilder, TextInputBuilder, TextInputStyle, ChannelType, PermissionFlagsBits, Partials,
} = require("discord.js");
const pollito = require("./pollito");
const razones = require("./razones");

const env = process.env;
if (!env.DISCORD_TOKEN) { console.error("Falta la variable de entorno DISCORD_TOKEN"); process.exit(1); }

const CANAL_REGLAS = "1585658709374271552";
const CANAL_LOG_MOD = "1585706494941462619";
const CANAL_SOLICITUDES = "1587269388308840630"; // solicitudes de baneo
const CANALES_CIERRE = ["1585658709520949264", "1585658709520949265"];
const LINK_CONTACTO = "https://discord.com/channels/1585658708661244017/1585658709374271556";

const ROL_MOD = "1585658708837408910";
const ROL_MOD_EXTRA = "1585658708837408909"; // mismos permisos que ROL_MOD
const ROL_ADMIN = "1585658708837408913";
const ROL_OWNER = "1585658708837408916";
const STAFF = [ROL_MOD, ROL_MOD_EXTRA, ROL_ADMIN, ROL_OWNER];
const ALTOS = [ROL_ADMIN, ROL_OWNER];
const ROL_POST = "1585658708837408908";
const ROL_AVISO_POST = "1585658708661244018";
// El dueño del servidor y el rol Owner pueden usar y aprobar todo
const esOwner = (miembro) => miembro.id === miembro.guild?.ownerId || miembro.roles.cache.has(ROL_OWNER);

// MessageContent es un intent privilegiado: actívalo en el Developer Portal (Bot > Privileged Gateway Intents)
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel], // necesario para recibir DMs
});
const enviar = async (id, msg) => (await client.channels.fetch(id)).send(msg);
const CELESTE = 0x87ceeb; // color de todos los embeds
const celeste = () => new EmbedBuilder().setColor(CELESTE);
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

// ── Datos (MongoDB si existe MONGODB_URI; si no, archivo local) ──
const ARCHIVO = path.join(env.DATA_DIR || __dirname, "datos.json");
// Si el archivo está dañado, el bot se detiene en vez de sobrescribirlo
const datos = !env.MONGODB_URI && fs.existsSync(ARCHIVO) ? JSON.parse(fs.readFileSync(ARCHIVO, "utf8")) : {};
let coleccion = null;
let escritura = Promise.resolve(); // las escrituras van en orden, una tras otra

async function cargarDatos() {
  if (env.MONGODB_URI) {
    const { MongoClient } = require("mongodb");
    const mongo = new MongoClient(env.MONGODB_URI);
    await mongo.connect();
    coleccion = mongo.db("modbot").collection("datos");
    for await (const doc of coleccion.find()) (datos[doc.tabla] ||= {})[doc.clave] = doc.valor;
    console.log("Datos cargados desde MongoDB");
  } else {
    console.warn("Sin MONGODB_URI: los datos se guardan en un archivo local");
  }
  Object.assign(mutes, leerDato("mutes", "activos", {}));
}

function leerDato(tabla, clave, porDefecto) {
  const valor = datos[tabla]?.[clave];
  return valor === undefined ? porDefecto : structuredClone(valor);
}

function guardarDato(tabla, clave, valor) {
  (datos[tabla] ||= {})[clave] = structuredClone(valor);
  if (coleccion) {
    const copia = structuredClone(valor);
    escritura = escritura
      .then(() => coleccion.updateOne({ _id: `${tabla}:${clave}` }, { $set: { tabla, clave, valor: copia } }, { upsert: true }))
      .catch((e) => console.error("[Base de datos]", e.message));
    return;
  }
  // Se escribe en un temporal y se renombra para no dejar el archivo a medias
  fs.writeFileSync(`${ARCHIVO}.tmp`, JSON.stringify(datos));
  fs.renameSync(`${ARCHIVO}.tmp`, ARCHIVO);
}

// ── Puntos e historial ──
const STORE_PUNTOS = "puntos";
const STORE_CASOS = "casos";
const PUNTOS_BAN = 20;
// puntos necesarios -> minutos de mute (con 1 y 2 puntos no hay mute)
const SANCIONES = [
  [3, 30], [4, 40], [5, 60], [6, 180], [7, 240], [8, 360], [9, 480], [10, 600],
  [11, 660], [12, 720], [13, 780], [14, 840], [15, 900], [16, 960], [17, 1020], [18, 1080], [19, 1140],
];
const MAX_MUTE = 28 * 24 * 60;

const leerPuntos = (userId) => Number(leerDato(STORE_PUNTOS, userId, 0)) || 0;
const leerCasos = (userId) => leerDato(STORE_CASOS, userId, []);

function guardarCaso(userId, tipo, razon, mod, puntos = 0) {
  const casos = leerCasos(userId);
  const id = Date.now().toString(36);
  casos.push({ id, ts: Date.now(), tipo, razon, modId: mod.id, mod: mod.username, puntos });
  guardarDato(STORE_CASOS, userId, casos.slice(-200));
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
const mutes = {}; // { userId: { guildId, roles, hasta, desde } } (se llena en cargarDatos)
const guardarMutes = () => guardarDato("mutes", "activos", mutes);

async function quitarRoles(miembro, hasta, motivo) {
  // Solo se quitan los roles que el bot puede manejar (no Booster, roles de bots ni superiores al suyo)
  const quitables = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && r.id !== ROL_MUTE && r.editable);
  const anterior = mutes[miembro.id];
  const previos = anterior?.roles || [];
  mutes[miembro.id] = { guildId: miembro.guild.id, roles: [...new Set([...previos, ...quitables.keys()])], hasta, desde: Date.now() };
  guardarMutes(); // primero se guardan, después se quitan

  const fijos = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && !r.editable);
  try {
    await miembro.roles.set([...new Set([...fijos.keys(), ROL_MUTE])], motivo);
  } catch (e) {
    if (anterior) mutes[miembro.id] = anterior;
    else delete mutes[miembro.id];
    guardarMutes();
    throw e;
  }
}

function olvidarMute(userId) {
  if (!mutes[userId]) return;
  delete mutes[userId];
  guardarMutes();
}

async function devolverRoles(miembro) {
  const dato = mutes[miembro.id];
  const actuales = miembro.roles.cache.filter((r) => r.id !== miembro.guild.id && r.id !== ROL_MUTE);
  const devolver = (dato?.roles || []).filter((id) => miembro.guild.roles.cache.get(id)?.editable);
  await miembro.roles.set([...new Set([...actuales.keys(), ...devolver])]);
  olvidarMute(miembro.id);
}

// Devuelve los roles cuando el mute termina (o si alguien quita el rol de mute a mano)
async function revisarMutes() {
  for (const userId of Object.keys(mutes)) {
    await enCola(userId, async () => {
      const dato = mutes[userId];
      if (!dato) return;
      const guild = await client.guilds.fetch(dato.guildId);
      const miembro = await guild.members.fetch({ user: userId, force: true }).catch(() => null);
      if (!miembro) return; // salió del servidor: se conserva el mute por si vuelve
      // Con una solicitud de baneo pendiente el mute no vence y, si se lo quitan, se vuelve a poner
      if (leerSolicitud(userId)) {
        if (miembro.roles.cache.has(ROL_MUTE)) return;
        return quitarRoles(miembro, dato.hasta ?? 0, "Solicitud de baneo pendiente");
      }
      // Los mutes antiguos no tienen "hasta": se usa el aislamiento que ya tenían
      const hasta = dato.hasta ?? miembro.communicationDisabledUntilTimestamp ?? 0;
      if (hasta <= Date.now()) return devolverRoles(miembro);
      if (miembro.roles.cache.has(ROL_MUTE)) return;
      // Si salió y volvió a entrar se le pone otra vez; si se lo quitaron a mano, se le devuelven los roles
      if (miembro.joinedTimestamp > dato.desde) return quitarRoles(miembro, hasta, "Volvió a entrar estando muteado");
      await devolverRoles(miembro);
    }).catch((e) => console.error("[Mutes]", e.message));
  }
}

// Solo usa el rol de mute (nunca aísla). No acorta un mute que ya esté activo
async function silenciar(miembro, minutos, motivo) {
  const hasta = Math.max(Date.now() + minutos * 60000, mutes[miembro.id]?.hasta || 0);
  await quitarRoles(miembro, hasta, motivo.slice(0, 500));
}

// ── Avisos ──
// Acepta un texto simple o un mensaje ya armado
const mandarDM = (usuario, mensaje) =>
  usuario.send(typeof mensaje === "string" ? { content: mensaje, allowedMentions: { parse: [] } } : mensaje)
    .then(() => true)
    .catch((e) => { console.error("[DM]", e.message); return false; });

// Aviso de sanción con encabezado (si falta la imagen, se envía igual, sin ella)
const IMAGEN_SANCION = path.join(__dirname, "sancion.png");
function mensajeSancion(contenido) {
  const mensaje = { components: [texto(contenido)], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
  if (fs.existsSync(IMAGEN_SANCION)) {
    mensaje.components.unshift(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL("attachment://sancion.png")));
    mensaje.files = [new AttachmentBuilder(IMAGEN_SANCION, { name: "sancion.png" })];
  } else {
    console.warn("[Sanción] Falta el archivo sancion.png junto a index.js");
  }
  return mensaje;
}

// ── Últimos mensajes del usuario sancionado ──
const MENSAJES_REVISION = 20;

// Usa el buscador de Discord: trae mensajes de todos los canales que el bot puede leer
async function buscarMensajes(guildId, userId) {
  const query = new URLSearchParams({
    author_id: userId, limit: String(MENSAJES_REVISION), sort_by: "timestamp", sort_order: "desc", include_nsfw: "true",
  });
  for (let intento = 0; intento < 3; intento++) {
    const res = await client.rest.get(`/guilds/${guildId}/messages/search`, { query });
    if (res.messages) return res.messages.map((grupo) => grupo.find((m) => m.author.id === userId) || grupo[0]);
    // Discord todavía está indexando: se espera y se vuelve a intentar
    await new Promise((listo) => setTimeout(listo, Math.min(res.retry_after || 2, 5) * 1000));
  }
  throw new Error("Discord todavía está indexando los mensajes");
}

// Deja el texto en una sola línea, corto y sin nada que rompa el enlace
function textoEnlace(contenido) {
  let t = contenido
    .replace(/(https?:\/\/|www\.|discord\.gg\/)\S+/gi, "(enlace)")
    .replace(/<a?:(\w+):\d+>/g, ":$1:")
    .replace(/<@[!&]?\d+>/g, "@mención")
    .replace(/<#\d+>/g, "#canal")
    .replace(/\[/g, "(").replace(/\]/g, ")")
    .replace(/\s+/g, " ").trim();
  // Máximo 90 caracteres ya escapados, para que siempre quepan los 20
  const escapar = (x) => x.replace(/[\\*_~`|>#]/g, "\\$&");
  if (escapar(t).length > 90) {
    while (escapar(t).length > 89) t = t.slice(0, -1);
    return `${escapar(t)}…`;
  }
  return escapar(t) || "(archivo o sticker)";
}

async function embedMensajes(guildId, userId) {
  const embed = celeste().setTitle(`💬 Últimos ${MENSAJES_REVISION} mensajes`);
  try {
    let lista = "";
    for (const m of await buscarMensajes(guildId, userId)) {
      const linea = `[${textoEnlace(m.content || "")}](https://discord.com/channels/${guildId}/${m.channel_id}/${m.id})\n`;
      if (lista.length + linea.length > 3800) break; // límite de tamaño de Discord
      lista += linea;
    }
    return embed.setDescription(lista || "No se encontraron mensajes.");
  } catch (e) {
    console.error("[Mensajes]", e.message);
    return embed.setDescription("⚠️ No se pudieron cargar los mensajes.");
  }
}

const botonesRevision = () =>
  new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("rev_ok").setLabel("Revisado").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("rev_mejorar").setLabel("Puede mejorar").setStyle(ButtonStyle.Secondary));

// Registro en los canales de logs: las sanciones van a CANAL_LOG_MOD y lo demás a CANAL_LOG_GENERAL.
// Con "sancionado" se añaden sus últimos mensajes y los botones de revisión
const CANAL_LOG_GENERAL = "1585658709886111964";
const TITULOS_SANCION = ["/warn", "/mute", "/requestban", "/unmute"];
const TITULOS_CON_PING = ["/requestban"]; // solo estos etiquetan a Admin y Owner

async function registrar(i, titulo, campos, sancionado) {
  try {
    const embeds = [celeste().setTitle(titulo).addFields(
      ...campos.map(([name, value]) => ({ name, value: String(value).slice(0, 1024) })),
      { name: "Staff", value: `<@${i.user.id}> (${i.user.username})` },
      { name: "Usado en", value: `<#${i.channelId}>` }
    ).setTimestamp()];
    if (sancionado) embeds.push(await embedMensajes(i.guild.id, sancionado));

    const canal = TITULOS_SANCION.includes(titulo) ? CANAL_LOG_MOD : CANAL_LOG_GENERAL;
    const conPing = TITULOS_CON_PING.includes(titulo);
    await enviar(canal, {
      content: conPing ? ALTOS.map((id) => `<@&${id}>`).join(" ") : undefined,
      embeds,
      components: sancionado ? [botonesRevision()] : [],
      allowedMentions: conPing ? { roles: ALTOS } : { parse: [] },
    });
    return true;
  } catch (e) {
    console.error("[Log]", e.message);
    return false;
  }
}

async function revisarRegistro(i) {
  if (!esOwner(i.member) && !i.member.roles.cache.has(ROL_ADMIN))
    return i.editReply("No tienes permiso para revisar este registro.");
  await enCola(`rev:${i.message.id}`, async () => {
    const registro = await i.channel.messages.fetch({ message: i.message.id, force: true });
    if (!registro.components.length) return i.editReply("Este registro ya fue revisado.");
    const resultado = i.customId === "rev_ok" ? "✅ Revisado" : "📝 Puede mejorar";
    const [principal, ...resto] = registro.embeds;
    await registro.edit({
      embeds: [EmbedBuilder.from(principal).addFields({ name: "Revisión", value: `${resultado} por <@${i.user.id}>` }), ...resto],
      components: [],
    });
    await i.editReply(`Marcado como: ${resultado}.`);
  });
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
  if (miembro && !esOwner(i.member) && miembro.roles.highest.position >= i.member.roles.highest.position)
    return "Ese usuario tiene un rol igual o superior al tuyo.";
  return null;
}

// ── Solicitudes de baneo ──
const leerSolicitud = (userId) => leerDato("solicitudes", userId, null);
const guardarSolicitud = (userId, solicitud) => guardarDato("solicitudes", userId, solicitud);
const avisoModeracion = (guild, lineas, razon) =>
  mensajeSancion(`🔹 **Aviso de moderación de ${guild.name}**\n${lineas}${razon ? `\n**Razón:** ${razon}` : ""}\n-# Si crees que es un error, contáctanos: ${LINK_CONTACTO}`);

// Quita el mute de la solicitud, salvo que ya tuviera un mute propio que siga activo
async function liberar(userId, miembro) {
  const hasta = mutes[userId]?.hasta || 0;
  if (hasta > Date.now()) return hasta;
  // Si no está en el servidor, revisarMutes le devuelve los roles cuando vuelva
  if (miembro) await devolverRoles(miembro);
  return 0;
}

// Silencia al usuario y publica la solicitud. Se llama siempre dentro de enCola
async function abrirSolicitud(i, usuario, miembro, razon, extraDM = "") {
  const userId = usuario.id;
  const canal = await client.channels.fetch(CANAL_SOLICITUDES);
  const id = Date.now().toString(36);
  const muteAnterior = mutes[userId];
  const casos = leerCasos(userId);

  if (miembro) {
    const hasta = muteAnterior ? muteAnterior.hasta ?? miembro.communicationDisabledUntilTimestamp ?? 0 : 0;
    await quitarRoles(miembro, hasta, "Solicitud de baneo pendiente");
  } else if (!muteAnterior) {
    // No está en el servidor: se le silencia si entra antes de que se decida
    mutes[userId] = { guildId: i.guild.id, roles: [], hasta: 0, desde: Date.now() };
    guardarMutes();
  }

  try {
    guardarSolicitud(userId, { id, guildId: i.guild.id, razon, solicitanteId: i.user.id, canalId: i.channelId });
    const recientes = casos.slice(-5).reverse()
      .map((c) => `\`${c.id}\` **${c.tipo}**: ${String(c.razon).replace(/\n/g, " ").slice(0, 120)}`).join("\n");
    await canal.send({
      content: `<@&${ROL_ADMIN}>`,
      embeds: [celeste().setTitle("🔨 Solicitud de baneo").setThumbnail(usuario.displayAvatarURL()).addFields(
        { name: "Usuario", value: datosUsuario(usuario) },
        { name: "Solicitado por", value: datosUsuario(i.user) },
        { name: "Razón", value: razon.slice(0, 1024) },
        { name: "Puntos", value: `${leerPuntos(userId)}/${PUNTOS_BAN}`, inline: true },
        { name: "Cuenta creada", value: `<t:${Math.floor(usuario.createdTimestamp / 1000)}:d>`, inline: true },
        { name: "Se unió", value: miembro?.joinedTimestamp ? `<t:${Math.floor(miembro.joinedTimestamp / 1000)}:d>` : "No está en el servidor", inline: true },
        { name: "Usado en", value: `<#${i.channelId}>`, inline: true },
        { name: "Historial reciente", value: recientes.slice(0, 1024) || "Sin moderaciones anteriores." }
      ).setTimestamp()],
      components: [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`ban_ok:${userId}:${id}`).setLabel("Aprobar baneo").setStyle(ButtonStyle.Danger),
        new ButtonBuilder().setCustomId(`ban_no:${userId}:${id}`).setLabel("Rechazar").setStyle(ButtonStyle.Secondary))],
      allowedMentions: { roles: [ROL_ADMIN] },
    });
  } catch (e) {
    // Si no se pudo publicar, se deshace todo para que no quede silenciado sin revisión
    guardarSolicitud(userId, null);
    if (!muteAnterior) {
      if (miembro) await devolverRoles(miembro);
      else olvidarMute(userId);
    }
    throw e;
  }

  return mandarDM(usuario, avisoModeracion(i.guild,
    `Has sido **silenciado temporalmente** mientras el equipo revisa un posible baneo. Te avisaremos cuando haya una decisión.${extraDM}`, razon));
}

async function requestban(i) {
  const usuario = i.options.getUser("username", true);
  const motivo = leerMotivo(i);
  if (motivo.error) return i.editReply(motivo.error);
  const reason = motivo.corta.slice(0, 900);
  const miembro = await i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null);

  const error = problema(i, usuario, miembro);
  if (error) return i.editReply(error);
  if (miembro && (!miembro.manageable || !i.guild.roles.cache.get(ROL_MUTE)?.editable))
    return i.editReply("No puedo silenciar a ese usuario. Revisa la posición y los permisos de mi rol.");

  await enCola(usuario.id, async () => {
    if (leerSolicitud(usuario.id)) return i.editReply("Ese usuario ya tiene una solicitud de baneo pendiente.");
    if (await i.guild.bans.fetch(usuario.id).catch(() => null)) return i.editReply("Ese usuario ya está baneado.");

    const dm = await abrirSolicitud(i, usuario, miembro, reason);
    try { guardarCaso(usuario.id, "solicitud de ban", reason, i.user); } catch (e) { console.error("[Casos]", e.message); }

    // Aviso público: no dice quién usó el comando (eso solo sale en solicitudes y logs)
    await i.channel.send({
      content: `🔨 Se ha enviado una solicitud de baneo para <@${usuario.id}>.\n**Razón:** ${reason}`,
      allowedMentions: { parse: [] },
    }).catch((e) => console.error("[Publico]", e.message));

    const registrado = await registrar(i, "/requestban", [
      ["Usuario", datosUsuario(usuario)], ["Razón", reason], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ], usuario.id);
    await terminar(i, `Solicitud de baneo enviada para <@${usuario.id}>.`, registrado, dm ? "" : " (No recibió el DM.)");
  });
}

async function resolverBan(i) {
  if (!esOwner(i.member) && !i.member.roles.cache.has(ROL_ADMIN))
    return i.editReply("No tienes permiso para resolver esta solicitud.");
  const [accion, userId, id] = i.customId.split(":");
  const aprobar = accion === "ban_ok";

  await enCola(userId, async () => {
    const solicitud = leerSolicitud(userId);
    if (solicitud?.id !== id) return i.editReply("Esta solicitud ya fue resuelta.");
    if (userId === i.user.id) return i.editReply("No puedes resolver tu propia sanción.");

    const usuario = await client.users.fetch(userId);
    const miembro = await i.guild.members.fetch({ user: userId, force: true }).catch(() => null);
    const razon = solicitud.razon;
    let dm;

    if (aprobar) {
      // Se comprueba antes del DM, para no avisar de un ban que va a fallar
      if (!i.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers) || (miembro && !miembro.bannable))
        return i.editReply("No puedo banear a ese usuario. Revisa la posición y los permisos de mi rol.");
      // El DM va antes del ban: después ya no se puede enviar
      dm = await mandarDM(usuario, avisoModeracion(i.guild, "Has sido **baneado**.", razon));
      await i.guild.members.ban(userId, { reason: `${razon} | aprobado por ${i.user.tag}`.slice(0, 500) });
      guardarSolicitud(userId, null);
      olvidarMute(userId);
    } else {
      const hasta = await liberar(userId, miembro);
      guardarSolicitud(userId, null);
      dm = await mandarDM(usuario, avisoModeracion(i.guild,
        "El equipo revisó tu caso y **no serás baneado**." +
        (hasta ? `\nTu silencio anterior sigue activo hasta <t:${Math.floor(hasta / 1000)}:f>.` : "\nSe ha retirado tu silencio.")));
    }

    try { guardarCaso(userId, aprobar ? "ban" : "ban rechazado", razon, i.user); } catch (e) { console.error("[Casos]", e.message); }
    await i.message.edit({
      embeds: [EmbedBuilder.from(i.message.embeds[0])
        .addFields({ name: "Resultado", value: `${aprobar ? "✅ Aprobado" : "❌ Rechazado"} por <@${i.user.id}>` })],
      components: [],
    }).catch((e) => console.error("[Solicitud]", e.message));

    if (aprobar) {
      const canal = await client.channels.fetch(solicitud.canalId).catch(() => null);
      await canal?.send({ content: `🔨 <@${userId}> ha sido baneado.`, allowedMentions: { parse: [] } })
        .catch((e) => console.error("[Publico]", e.message));
    }

    const registrado = await registrar(i, aprobar ? "Baneo aprobado" : "Baneo rechazado", [
      ["Usuario", datosUsuario(usuario)], ["Razón", razon],
      ["Solicitado por", `<@${solicitud.solicitanteId}>`], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ]);
    await terminar(i, aprobar ? "Baneo aprobado." : "Baneo rechazado.", registrado, dm ? "" : " (No recibió el DM.)");
  });
}

// ── Motivos predefinidos (razones.js) ──
// Devuelve el motivo elegido, o un "error" si no se puede usar
function leerMotivo(i) {
  const clave = i.options.getString("reason", true);
  const detalle = i.options.getString("detalle")?.trim() || "";
  if (!razones.existe(clave)) return { error: "Elige una razón de la lista de sugerencias." };
  if (clave === "otro" && !detalle) return { error: "Si eliges \"Otro\", escribe el motivo en la opción detalle." };
  return { clave, detalle, corta: razones.corta(clave, detalle) };
}

// DM largo de la sanción; "extra" añade la duración y los puntos totales
function dmSancion(i, tipo, extra = "") {
  const { clave, detalle } = leerMotivo(i);
  return mensajeSancion(razones.larga(clave, tipo, detalle, LINK_CONTACTO) + extra);
}

// ── /warn /mute /verbalwarn ──
const MAX_USUARIOS_WARN = 5;
// username, username2, ... username5
const OPCIONES_USUARIO = Array.from({ length: MAX_USUARIOS_WARN }, (_, n) => (n ? `username${n + 1}` : "username"));
// /verbalwarn usa user, user2, ... user5
const OPCIONES_VERBAL = OPCIONES_USUARIO.map((n) => n.replace("username", "user"));
// Puntos que suma cada comando (la advertencia verbal no suma)
const PUNTOS_POR_TIPO = { warn: 1, mute: 2, verbalwarn: 0 };

async function sancionar(i) {
  const tipo = i.commandName;
  const motivo = leerMotivo(i);
  if (motivo.error) return i.editReply(motivo.error);
  const reason = motivo.corta;
  // Si repiten a alguien, solo se sanciona una vez
  const usuarios = [...new Map(
    (tipo === "verbalwarn" ? OPCIONES_VERBAL : OPCIONES_USUARIO).map((n) => i.options.getUser(n)).filter(Boolean).map((u) => [u.id, u])
  ).values()];

  let minutos = 0;
  if (tipo === "mute") {
    minutos = leerDuracion(i.options.getString("time", true));
    if (!minutos) return i.editReply("Tiempo inválido. Usa 10m, 2h o 1d (máximo 28d).");
  }

  const resultados = [];
  // Uno por uno: si falla con alguien, se sigue con los demás
  for (const usuario of usuarios) {
    try {
      resultados.push(await sancionarUsuario(i, usuario, tipo, reason, minutos));
    } catch (e) {
      console.error("[Sanción]", e.message);
      resultados.push({ linea: `❌ <@${usuario.id}>: ${e.message}` });
    }
  }

  const sancionados = resultados.filter((r) => r.id);
  if (sancionados.length) {
    const menciones = (lista) => lista.map((r) => `<@${r.id}>`).join(", ");
    const sumados = PUNTOS_POR_TIPO[tipo];
    const solicitados = sancionados.filter((r) => r.solicitado);
    // La advertencia verbal solo muestra lo que dijo el moderador
    const publico = tipo === "verbalwarn"
      ? `Un moderador ha dicho esto a ${menciones(sancionados)}:\n> ${reason}`
      : `${sumados === 1 ? "Se ha añadido 1 punto" : `Se han añadido ${sumados} puntos`} a ${menciones(sancionados)}.` +
        (solicitados.length ? ` Se ha enviado una solicitud de baneo por acumulación de puntos para ${menciones(solicitados)}.` : "") +
        `\n**Razón:** ${reason}`;
    await i.channel.send({ content: publico, allowedMentions: { parse: [] } }).catch((e) => console.error("[Publico]", e.message));
  }

  await i.editReply({ content: resultados.map((r) => r.linea).join("\n"), allowedMentions: { parse: [] } });
}

// Sanciona a una sola persona y devuelve el resultado (sin "id" significa que no se sancionó)
async function sancionarUsuario(i, usuario, tipo, reason, minutos) {
  const fallo = (motivo) => ({ linea: `❌ <@${usuario.id}>: ${motivo}` });
  const miembro = await i.guild.members.fetch(usuario.id).catch(() => null);

  const error = problema(i, usuario, miembro);
  if (error) return fallo(error);
  if (!miembro) return fallo("Ese usuario no está en el servidor.");
  // La advertencia verbal no toca roles, así que no necesita permisos sobre el usuario
  if (tipo !== "verbalwarn" && (!miembro.manageable || !i.guild.roles.cache.get(ROL_MUTE)?.editable))
    return fallo("No puedo moderar a ese usuario. Revisa la posición y los permisos de mi rol.");

  if (tipo === "verbalwarn") return advertirVerbal(i, usuario, reason);

  return enCola(usuario.id, async () => {
    const sumados = PUNTOS_POR_TIPO[tipo];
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
      const antes = leerPuntos(usuario.id);
      total = antes + sumados;
      guardarDato(STORE_PUNTOS, usuario.id, total);
      if (total >= PUNTOS_BAN) autoBan = true;
      else autoMute = SANCIONES.filter(([p]) => antes < p && total >= p).pop()?.[1] || 0;
    } catch (e) {
      console.error("[Puntos]", e.message);
      acciones.push("ERROR: revisa puntos y sanción a mano");
    }

    const estado = total === null ? "" : `\nPuntos totales: **${total}**`;
    const puntosDM = `\nPuntos sumados: **${sumados}**${estado}`;
    let solicitado = false;

    // Al llegar al límite no se banea: se pide aprobación
    if (autoBan && !leerSolicitud(usuario.id)) {
      try {
        dm = await abrirSolicitud(i, usuario, miembro, `Llegó a ${total} puntos. ${reason}`.slice(0, 900), puntosDM);
        solicitado = true;
        acciones.push(`Solicitud de baneo (${PUNTOS_BAN} puntos)`);
      } catch (e) {
        console.error("[Solicitud]", e.message);
        acciones.push("ERROR: no se envió la solicitud, usa /requestban");
      }
    } else if (autoBan) {
      acciones.push("Ya tiene una solicitud de baneo pendiente");
    }

    if (!solicitado) {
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
      let extra = "";
      if (tipo === "mute") extra += `\nDuración del silencio: **${formatoDuracion(minutos)}**`;
      if (autoMute) extra += `\nPor acumular puntos tienes un mute de **${formatoDuracion(autoMute)}**.`;
      if (total !== null) extra += `\nPuntos totales: **${total}**`;
      dm = await mandarDM(usuario, dmSancion(i, tipo, extra ? `\n${extra}` : ""));
    }

    let casoId = "sin guardar";
    try {
      casoId = guardarCaso(usuario.id, tipo === "mute" ? `mute ${formatoDuracion(minutos)}` : tipo, reason, i.user, sumados);
    } catch (e) { console.error("[Casos]", e.message); }

    const resumen = acciones.join(" + ") || "Advertencia";
    const registrado = await registrar(i, `/${tipo}`, [
      ["Usuario", datosUsuario(usuario)], ["Acción", resumen], ["Razón", reason],
      ["Puntos", total === null ? "Desconocido" : `+${sumados} (total: ${total})`],
      ["Caso", casoId], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ], usuario.id);

    return {
      id: usuario.id,
      solicitado,
      linea: `✅ ${resumen} → <@${usuario.id}>.${dm ? "" : " (No recibió el DM.)"}${registrado ? "" : " ⚠️ No se pudo enviar el registro."}`,
    };
  });
}

// Advertencia verbal: avisa, guarda el caso y registra, sin puntos ni mutes
function advertirVerbal(i, usuario, reason) {
  return enCola(usuario.id, async () => {
    const dm = await mandarDM(usuario, dmSancion(i, "verbalwarn"));

    let casoId = "sin guardar";
    try {
      casoId = guardarCaso(usuario.id, "advertencia verbal", reason, i.user);
    } catch (e) { console.error("[Casos]", e.message); }

    const registrado = await registrar(i, "/verbalwarn", [
      ["Usuario", datosUsuario(usuario)], ["Acción", "Advertencia verbal"], ["Razón", reason],
      ["Caso", casoId], ["DM", dm ? "Entregado" : "No se pudo entregar"],
    ], usuario.id);

    return {
      id: usuario.id,
      linea: `✅ Advertencia verbal → <@${usuario.id}>.${dm ? "" : " (No recibió el DM.)"}${registrado ? "" : " ⚠️ No se pudo enviar el registro."}`,
    };
  });
}

// ── /unwarn ──
async function unwarn(i) {
  const usuario = i.options.getUser("username", true);
  const cantidad = i.options.getInteger("amount", true);
  const reason = i.options.getString("reason") || "Sin especificar";
  await enCola(usuario.id, async () => {
    const antes = leerPuntos(usuario.id);
    const quitados = Math.min(cantidad, antes);
    if (!quitados) return i.editReply("Ese usuario no tiene puntos.");
    const total = antes - quitados;
    guardarDato(STORE_PUNTOS, usuario.id, total);
    try { guardarCaso(usuario.id, "unwarn", reason, i.user, -quitados); } catch (e) { console.error("[Casos]", e.message); }

    const dm = await mandarDM(usuario, `🔹 Se te han quitado **${textoPuntos(quitados)}** en ${i.guild.name}. Ahora tienes **${total}**.`);
    const publico = `${quitados === 1 ? "Se ha quitado 1 punto" : `Se han quitado ${quitados} puntos`} a <@${usuario.id}>.`;
    const conRazon = i.options.getString("reason") ? `\n**Razón:** ${reason.slice(0, 900)}` : "";
    await i.channel.send({ content: publico + conRazon, allowedMentions: { parse: [] } }).catch((e) => console.error("[Publico]", e.message));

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
  if (!miembro.manageable) return i.editReply("No puedo moderar a ese usuario.");

  await enCola(usuario.id, async () => {
    if (leerSolicitud(usuario.id)) return i.editReply("Tiene una solicitud de baneo pendiente: apruébenla o rechácenla primero.");
    // Por si quedó un aislamiento de antes de este cambio
    if (miembro.communicationDisabledUntilTimestamp > Date.now())
      await miembro.disableCommunicationUntil(null, `Unmute by ${i.user.tag}`).catch((e) => console.error("[Mutes]", e.message));
    await devolverRoles(miembro);
    try { guardarCaso(usuario.id, "unmute", "N/A", i.user); } catch (e) { console.error("[Casos]", e.message); }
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
    try { guardarCaso(usuario.id, "unban", reason, i.user); } catch (e) { console.error("[Casos]", e.message); }
    const puntos = leerPuntos(usuario.id);
    const registrado = await registrar(i, "/unban", [["Usuario", datosUsuario(usuario)], ["Razón", reason]]);
    const alerta = puntos >= PUNTOS_BAN - 1 ? ` Tiene ${puntos} puntos: usa /unwarn o el próximo warn pedirá banearlo otra vez.` : "";
    await terminar(i, `<@${usuario.id}> fue desbaneado.`, registrado, alerta);
  });
}

// ── /whois /note /delcase ──
async function whois(i) {
  const usuario = i.options.getUser("username", true);
  const pagina = i.options.getInteger("page") || 1;
  const puntos = leerPuntos(usuario.id);
  const casos = leerCasos(usuario.id);
  const [miembro, ban] = await Promise.all([
    i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null),
    i.guild.bans.fetch(usuario.id).catch(() => null),
  ]);

  const fecha = (ms) => `<t:${Math.floor(ms / 1000)}:d>`;
  const paginas = Math.max(1, Math.ceil(casos.length / 8));
  const p = Math.min(pagina, paginas);
  const lista = [...casos].reverse().slice((p - 1) * 8, p * 8).map((c) =>
    `\`${c.id}\` **${c.tipo}** ${fecha(c.ts)} por <@${c.modId}>` +
    `${c.puntos ? ` (${c.puntos > 0 ? "+" : ""}${c.puntos})` : ""}\n> ${String(c.razon).replace(/\n/g, " ").slice(0, 200)}`);

  const muteado = mutes[usuario.id]?.hasta > Date.now();
  const roles = miembro?.roles.cache.filter((r) => r.id !== i.guild.id).map((r) => `<@&${r.id}>`).join(" ");

  await i.editReply({
    embeds: [celeste()
      .setTitle(`${usuario.username} (${usuario.id})`)
      .setThumbnail(usuario.displayAvatarURL())
      .setDescription(lista.join("\n") || "Sin moderaciones registradas.")
      .addFields(
        { name: "Puntos", value: `${puntos}/${PUNTOS_BAN}`, inline: true },
        { name: "Estado", value: ban ? "Baneado" : leerSolicitud(usuario.id) ? "Baneo pendiente de aprobación" : muteado ? `Muteado hasta <t:${Math.floor(mutes[usuario.id].hasta / 1000)}:f>` : miembro ? "Activo" : "Fuera del servidor", inline: true },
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
    const id = guardarCaso(usuario.id, "nota", nota, i.user);
    const registrado = await registrar(i, "/note", [["Usuario", datosUsuario(usuario)], ["Nota", nota], ["Caso", id]]);
    await terminar(i, `Nota guardada para <@${usuario.id}>.`, registrado);
  });
}

async function delcase(i) {
  const usuario = i.options.getUser("username", true);
  const id = i.options.getString("id", true).trim();
  await enCola(usuario.id, async () => {
    const casos = leerCasos(usuario.id);
    const caso = casos.find((c) => c.id === id);
    if (!caso) return i.editReply("No encontré ese caso. Mira el ID en /whois.");

    let total = leerPuntos(usuario.id);
    if (caso.puntos) {
      total = Math.max(0, total - caso.puntos);
      guardarDato(STORE_PUNTOS, usuario.id, total);
    }
    guardarDato(STORE_CASOS, usuario.id, casos.filter((c) => c !== caso));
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

// ── /decir ──
// El bot publica el texto como si fuera suyo; quién lo usó solo queda en los logs
async function decir(i) {
  const contenido = i.options.getString("mensaje", true);
  // Sin menciones: así nadie puede usar al bot para avisar a @everyone o a roles
  await i.channel.send({ content: contenido, allowedMentions: { parse: [] } });
  const campos = [["Mensaje", contenido.slice(0, 1024)]];
  if (contenido.length > 1024) campos.push(["Mensaje (continuación)", contenido.slice(1024)]);
  const registrado = await registrar(i, "/decir", campos);
  await terminar(i, "Mensaje publicado.", registrado);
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

// ── Tickets ──
const CATEGORIA_TICKETS = "1585658709374271555";
const ROL_SOPORTE = "1585658708833079383";
const ROL_TICKET_ADMIN = "1585658708833079384";
const ROL_MANAGER = "1585658708837408916";
const IMAGEN_TICKET = path.join(__dirname, "TicketEncabezado.png");
const IMAGEN_CERRADO = path.join(__dirname, "TicketCerrado.png");
const CANAL_SUGERENCIAS = "https://discord.com/channels/1585658708661244017/1585658709520949266";
const CANAL_APELAR_PUNTOS = "https://discord.com/channels/1585658708661244017/1585658709374271556";
const MAX_ARCHIVO = 10 * 1024 * 1024;

// "roles" = quién puede ver el canal; "rol" = a quién se etiqueta
const TIPOS = {
  soporte: {
    nombre: "Departamento de soporte", emoji: "❔", rol: ROL_SOPORTE,
    roles: [ROL_SOPORTE, ROL_TICKET_ADMIN, ROL_MANAGER],
    descripcion: "Preguntas, ayuda general y reportes de jugadores",
  },
  admin: {
    nombre: "Departamento administrativo", emoji: "📔", rol: ROL_TICKET_ADMIN,
    roles: [ROL_TICKET_ADMIN, ROL_MANAGER],
    descripcion: "Baneos del Vecindario, reportes de moderadores y apelaciones",
  },
  manager: {
    nombre: "Departamento de managers", emoji: "🛠️", rol: ROL_MANAGER,
    roles: [ROL_MANAGER],
    descripcion: "Asuntos graves, abuso de autoridad y reportes de administradores",
  },
};

const leerTicket = (userId) => leerDato("tickets", userId, null);
const guardarTicket = (userId, ticket) => guardarDato("tickets", userId, ticket);
const buscarTicket = (canalId) => Object.entries(datos.tickets || {}).find(([, t]) => t?.canal === canalId)?.[0];
const colaTicket = (userId, tarea) => enCola(`ticket:${userId}`, tarea);
const nivelTicket = (miembro) =>
  esOwner(miembro) || miembro.roles.cache.has(ROL_MANAGER) ? 3
  : miembro.roles.cache.has(ROL_TICKET_ADMIN) ? 2
  : miembro.roles.cache.has(ROL_SOPORTE) ? 1 : 0;

// Panel público, con el mismo estilo que las reglas
function panelTickets() {
  return {
    components: [
      texto(
        "## 🎫 Centro de tickets\n" +
          "### ¿Necesitas ayuda? Abre un ticket y nuestro equipo te atenderá por mensaje directo, de forma privada.\n" +
          "-# Elige el departamento correcto en el menú de abajo para que tu solicitud llegue al equipo indicado."
      ),
      texto("### 🔹 Departamento de *soporte* ❔"),
      caja([
        "**Ayuda general.** Preguntas, asistencia y orientación sobre el juego o el servidor de Discord, y consultas que no correspondan a otra categoría.",
        "**Reportes de jugadores.** Jugadores del Vecindario o comportamientos injustos, inapropiados o abusivos en el juego o en Discord.",
        "**Fallos y hackers.** Reporta errores, jugadores que se aprovechan de ellos o problemas técnicos del servidor de Discord.",
      ]),
      texto("### 🔹 Departamento *administrativo* 📔"),
      caja([
        "**Baneos del Vecindario.** Apela un baneo dentro del juego o reporta problemas con el sistema de apelaciones.",
        "**Casos sin resolver.** Asuntos que el equipo de soporte no pueda solucionar.",
        "**Reportes de moderadores.** Reporta a un moderador o moderador junior. Solo lo verán los supervisores y la persona denunciada no será notificada.",
      ]),
      texto("### 🔹 Departamento de *managers* 🛠️"),
      caja([
        "**Decisiones injustas.** Moderaciones que requieran una revisión adicional, imparcial o de mayor autoridad.",
        "**Abuso de autoridad.** Conductas indebidas de un miembro del personal.",
        "**Reportes de administradores.**",
      ]),
      texto("### 🔹 Antes de abrir un ticket 🚫"),
      caja([
        `**Sugerencias para el juego:** envíalas en [este canal](${CANAL_SUGERENCIAS}).`,
        "**Ser moderador:** la administración selecciona directamente a los moderadores.",
        "**Avatares inapropiados (+18):** repórtalos a Roblox. Si además hay mala conducta en el juego, abre un ticket.",
        `**Baneos de Discord:** no se pueden apelar. Los **puntos** sí, en [este canal](${CANAL_APELAR_PUNTOS}), cuando tengan al menos 30 días.`,
        "**Respeta al personal.** No se tolerará el trato ofensivo o abusivo. Todos los reportes se tratan con seriedad y confidencialidad.",
      ]),
      menuTickets(),
    ],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] },
  };
}

const menuTickets = () =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("ticket_tipo")
      .setPlaceholder("📩 Elige un departamento para abrir un ticket")
      .addOptions(Object.entries(TIPOS).map(([value, t]) => ({
        value, label: t.nombre, emoji: t.emoji, description: t.descripcion,
      })))
  );

function formulario(tipo) {
  const campo = (id, label, style, max, required = true) =>
    new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max).setRequired(required));
  return new ModalBuilder()
    .setCustomId(`ticket_form:${tipo}`)
    .setTitle(TIPOS[tipo].nombre)
    .addComponents(
      campo("usuario", "Tu usuario de Discord y Roblox", TextInputStyle.Short, 100),
      campo("suceso", "Cuéntanos qué sucedió", TextInputStyle.Paragraph, 1000),
      campo("extra", "¿Algo más que deberíamos saber?", TextInputStyle.Paragraph, 1000, false),
    );
}

// Encabezado que ven tanto el usuario (en su DM) como el staff (en el canal)
const encabezado = (mencion) => ({
  components: [
    new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL("attachment://TicketEncabezado.png")),
    texto(
      `> 🔹 **¡Hej! ${mencion}, gracias por contactar al departamento de soporte. Asegúrate de proporcionar toda la información necesaria en este canal para que nuestro equipo pueda ayudarte lo antes posible.**`
    ),
    texto("-# El miembro del personal que te atiende permanecerá en el anonimato. ¡No te preocupes, estás hablando con una persona real!"),
  ],
  files: [new AttachmentBuilder(IMAGEN_TICKET, { name: "TicketEncabezado.png" })],
  flags: MessageFlags.IsComponentsV2,
});

async function crearTicket(i, tipo) {
  const info = TIPOS[tipo];
  const userId = i.user.id;
  await colaTicket(userId, async () => {
    if (leerTicket(userId)) return i.editReply("Ya tienes un ticket abierto. Escríbeme por DM para continuar.");
    if (!fs.existsSync(IMAGEN_TICKET)) throw new Error("Falta el archivo TicketEncabezado.png junto a index.js");

    const { ViewChannel, SendMessages, ReadMessageHistory, AttachFiles, EmbedLinks, AddReactions } = PermissionFlagsBits;
    const permisos = [ViewChannel, SendMessages, ReadMessageHistory, AttachFiles, EmbedLinks, AddReactions];
    const canal = await i.guild.channels.create({
      name: `${tipo}-${i.user.username}`.slice(0, 90),
      type: ChannelType.GuildText,
      parent: CATEGORIA_TICKETS,
      permissionOverwrites: [
        { id: i.guild.roles.everyone.id, deny: [ViewChannel] },
        ...info.roles.map((id) => ({ id, allow: permisos })),
        { id: client.user.id, allow: permisos },
      ],
    });

    try {
      try {
        await i.user.send({ ...encabezado(`<@${userId}>`), allowedMentions: { parse: [] } });
      } catch (e) {
        if (e.code !== 50007) throw e; // 50007 = DMs cerrados
        await canal.delete("No se pudo enviar el DM");
        return i.editReply("No pude enviarte un DM. Activa los mensajes directos de este servidor e inténtalo de nuevo.");
      }

      await canal.send({ ...encabezado(`<@&${info.rol}>`), allowedMentions: { roles: [info.rol] } });
      const campos = [
        ["Usuario de Discord y Roblox", i.fields.getTextInputValue("usuario")],
        ["¿Qué sucedió?", i.fields.getTextInputValue("suceso")],
        ["¿Algo más?", i.fields.getTextInputValue("extra") || "Nada más."],
      ];
      await canal.send({
        embeds: [celeste()
          .setTitle(`${info.emoji} ${info.nombre}`)
          .setDescription(`> **${i.user.username}** / ${userId}`)
          // Cada respuesta va en su propia cajita
          .addFields(campos.map(([name, value]) => ({ name, value: `\`\`\`\n${value.replace(/```/g, "'''")}\n\`\`\`` })))
          .setFooter({ text: "Lo que escribas aquí se envía al usuario. Empieza con // para una nota interna." })
          .setTimestamp()],
      });
      guardarTicket(userId, { canal: canal.id, tipo, estado: "abierto" });
    } catch (e) {
      await canal.delete("Error al crear el ticket").catch(() => {});
      throw e;
    }
    await i.editReply("✅ Tu ticket fue creado. Revisa tus mensajes directos para continuar.");
  });
}

// Parte un texto largo en trozos que quepan en un mensaje normal (máximo 2000)
function trozos(texto, max = 2000) {
  const partes = [];
  while (texto.length > max) {
    let corte = Math.max(texto.lastIndexOf("\n", max), texto.lastIndexOf(" ", max));
    if (corte < max / 2) corte = max;
    partes.push(texto.slice(0, corte));
    texto = texto.slice(corte).trimStart();
  }
  return texto ? [...partes, texto] : partes;
}

// Lo que escribe el usuario le llega al staff como mensaje normal, sin embed
async function reenviarPlano(canal, mensaje) {
  const nombre = mensaje.author.username.replace(/_/g, "\\_");
  const cabecera = `> **${nombre}** / ${mensaje.author.id}`;
  const archivos = [...mensaje.attachments.values()];
  const enviarTodo = async (adjuntos, enlazados) => {
    const partes = trozos([cabecera, mensaje.content, ...enlazados.map((a) => a.url)].filter(Boolean).join("\n"));
    for (const [n, content] of partes.entries()) {
      // Los archivos van junto con el último trozo
      const files = n === partes.length - 1 ? adjuntos.map((a) => ({ attachment: a.url, name: a.name })) : [];
      await canal.send({ content, files, allowedMentions: { parse: [] } });
    }
  };
  const ligeros = archivos.filter((a) => a.size <= MAX_ARCHIVO);
  try {
    await enviarTodo(ligeros, archivos.filter((a) => a.size > MAX_ARCHIVO));
  } catch (e) {
    if (e.code !== 40005) throw e; // 40005 = archivos demasiado grandes
    await enviarTodo([], archivos);
  }
}

// Envía la respuesta del staff al usuario, con sus archivos
async function reenviar(destino, mensaje, cabecera) {
  const archivos = [...mensaje.attachments.values()];
  const texto = `${cabecera}\n\n${mensaje.content}`.trim();
  const embeds = [];
  for (let n = 0; n < texto.length; n += 4096) {
    embeds.push(celeste().setDescription(texto.slice(n, n + 4096)));
  }
  const base = { embeds, allowedMentions: { parse: [] } };
  const pesados = archivos.filter((a) => a.size > MAX_ARCHIVO);
  const ligeros = archivos.filter((a) => a.size <= MAX_ARCHIVO);
  const enlaces = (lista) => lista.map((a) => a.url).join("\n") || undefined;
  try {
    await destino.send({ ...base, content: enlaces(pesados), files: ligeros.map((a) => ({ attachment: a.url, name: a.name })) });
  } catch (e) {
    if (e.code !== 40005) throw e; // 40005 = archivos demasiado grandes
    await destino.send({ ...base, content: enlaces(archivos) });
  }
}

async function mensajeTicket(m) {
  if (m.author.bot || m.system) return;
  const porDM = !m.guildId;
  const userId = porDM ? m.author.id : buscarTicket(m.channelId);
  if (!userId) return;
  if (!porDM && m.content.startsWith("//")) return; // nota interna

  await colaTicket(userId, async () => {
    const ticket = leerTicket(userId);
    const avisar = (t) => m.reply({ content: t, allowedMentions: { parse: [] } });
    if (!ticket) {
      if (porDM) await avisar(`No tienes un ticket abierto. Puedes abrir uno aquí: ${LINK_CONTACTO}`);
      return;
    }
    if (ticket.estado !== "abierto") return avisar("⏳ Este ticket está en proceso de cierre, así que tu mensaje no se envió.");
    if (!m.content && !m.attachments.size) return avisar("⚠️ Solo puedo enviar texto y archivos (no stickers ni reenvíos).");

    try {
      if (porDM) {
        const canal = await client.channels.fetch(ticket.canal);
        await reenviarPlano(canal, m);
      } else {
        const usuario = await client.users.fetch(userId);
        await reenviar(usuario, m, "> **Miembro anónimo del personal**");
        await m.react("✅").catch(() => {});
      }
    } catch (e) {
      console.error("[Ticket]", e.message);
      await avisar("❌ No se pudo entregar el mensaje.");
    }
  });
}

// ── Cierre ──
// Mensaje que recibe el usuario por DM al cerrarse su ticket
function mensajeCierre(userId) {
  const contenido = texto(
    `🔹 **¡Hej! <@${userId}>**\n\n` +
    `> **Gracias por contactar al departamento de soporte. Tu ticket ha sido cerrado, si tienes algún inconveniente con algo que sucedió en tu ticket, contacta a un administrador en un ticket administrativo por medio del canal: ${LINK_CONTACTO}**\n\n` +
    "-# ¡Agradecemos mucho que se haya puesto en contacto con nosotros! ¡Ten un día amigable!"
  );
  const mensaje = { components: [contenido], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
  // Si falta la imagen, el aviso se envía igual, sin encabezado
  if (fs.existsSync(IMAGEN_CERRADO)) {
    mensaje.components.unshift(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL("attachment://TicketCerrado.png")));
    mensaje.files = [new AttachmentBuilder(IMAGEN_CERRADO, { name: "TicketCerrado.png" })];
  } else {
    console.warn("[Ticket] Falta el archivo TicketCerrado.png junto a index.js");
  }
  return mensaje;
}

async function finalizarTicket(userId, canal) {
  guardarTicket(userId, null);
  const dm = await client.users.fetch(userId)
    .then((u) => u.send(mensajeCierre(userId)))
    .then(() => true)
    .catch((e) => { console.error("[Ticket]", e.message); return false; });
  await canal.send(`🔒 Ticket cerrado.${dm ? "" : " (El usuario no recibió el DM.)"}`);
  await canal.setName(`cerrado-${canal.name}`.slice(0, 90)).catch((e) => console.error("[Ticket]", e.message));
}

async function closerequest(i) {
  const userId = buscarTicket(i.channelId);
  if (!userId) return i.editReply("Usa este comando dentro de un ticket abierto.");
  await colaTicket(userId, async () => {
    const ticket = leerTicket(userId);
    if (!ticket) return i.editReply("Este ticket ya está cerrado.");
    const nivel = nivelTicket(i.member);
    if (nivel < 3 && ticket.estado !== "abierto") return i.editReply("Ya hay una solicitud de cierre pendiente.");
    if (nivel === 3) { // un manager no necesita aprobación
      await finalizarTicket(userId, i.channel);
      return i.editReply("Ticket cerrado.");
    }

    const aprueba = nivel === 2 ? ROL_MANAGER : ROL_TICKET_ADMIN;
    guardarTicket(userId, { ...ticket, estado: "pendiente", nivel });
    await i.channel.send({
      content: `<@&${aprueba}>`,
      embeds: [celeste().setTitle("🔒 Solicitud de cierre")
        .setDescription(`<@${i.user.id}> pide cerrar este ticket. Mientras se revisa, no se enviarán mensajes.`)],
      components: [new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("cierre_ok").setLabel("Aprobar cierre").setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId("cierre_no").setLabel("Rechazar").setStyle(ButtonStyle.Secondary))],
      allowedMentions: { roles: [aprueba] },
    });
    await i.editReply("Solicitud de cierre enviada.");
  });
}

async function resolverCierre(i) {
  const userId = buscarTicket(i.channelId);
  if (!userId) return i.editReply("Este ticket ya está cerrado.");
  await colaTicket(userId, async () => {
    const ticket = leerTicket(userId);
    if (ticket?.estado !== "pendiente") return i.editReply("No hay ninguna solicitud pendiente.");
    if (nivelTicket(i.member) <= ticket.nivel) return i.editReply("No tienes permiso para resolver esta solicitud.");

    await i.message.edit({ components: [] }).catch(() => {});
    if (i.customId === "cierre_ok") {
      await finalizarTicket(userId, i.channel);
      return i.editReply("Cierre aprobado.");
    }
    guardarTicket(userId, { canal: ticket.canal, tipo: ticket.tipo, estado: "abierto" });
    await i.channel.send(`↩️ <@${i.user.id}> rechazó el cierre. El ticket sigue abierto.`);
    await i.editReply("Cierre rechazado.");
  });
}

async function ticketembed(i) {
  await i.channel.send(panelTickets());
  await i.editReply("Panel de tickets publicado.");
}

// ── /post ──
async function post(i) {
  const titulo = i.options.getString("titulo", true);
  const link = i.options.getString("link", true).trim();
  if (!/^https?:\/\/\S+\.\S+$/i.test(link) || link.length > 512)
    return i.editReply("El enlace no es válido. Debe empezar con https:// y no tener espacios.");

  const mensaje = await i.channel.send({
    content: `<@&${ROL_AVISO_POST}>`, // la etiqueta solo notifica fuera del embed
    embeds: [celeste()
      .setTitle(titulo.toLocaleUpperCase("es"))],
    allowedMentions: { roles: [ROL_AVISO_POST] },
  });
  // El enlace va solo en otro mensaje para que Discord muestre la vista previa del video
  await i.channel.send({ content: link, allowedMentions: { parse: [] } });
  await mensaje.react("❕").catch((e) => console.error("[Post]", e.message));
  await i.editReply("Post publicado.");
}

// ── Comandos ──
const opcion = (type, name, description, extra = {}) => ({ type, name, description, required: true, ...extra });
const USUARIO = opcion(6, "username", "Usuario");
const RAZON = opcion(3, "reason", "Razón");
// Razón con sugerencias (warn, verbalwarn, mute y requestban)
const RAZON_LISTA = opcion(3, "reason", "Elige el motivo (escribe para buscar)", { autocomplete: true });
const DETALLE = opcion(3, "detalle", "Qué pasó exactamente (obligatorio con \"Otro\")", { required: false, max_length: 700 });

const COMANDOS_MOD = {
  whois: { roles: STAFF, run: whois, description: "Información y moderaciones de un usuario",
    options: [USUARIO, opcion(4, "page", "Página del historial", { required: false, min_value: 1 })] },
  warn: { roles: STAFF, run: sancionar, description: "Advertir hasta a 5 usuarios (+1 punto)",
    options: [USUARIO, RAZON_LISTA, DETALLE, ...OPCIONES_USUARIO.slice(1).map((n) => opcion(6, n, "Otro usuario", { required: false }))] },
  verbalwarn: { roles: STAFF, run: sancionar, description: "Advertencia verbal a hasta 5 usuarios (sin puntos)",
    options: [opcion(6, "user", "Usuario"), RAZON_LISTA, DETALLE, ...OPCIONES_VERBAL.slice(1).map((n) => opcion(6, n, "Otro usuario", { required: false }))] },
  mute: { roles: STAFF, run: sancionar, description: "Silenciar (+2 puntos)",
    options: [USUARIO, opcion(3, "time", "Ejemplo: 10m, 2h, 1d"), RAZON_LISTA, DETALLE] },
  requestban: { roles: STAFF, run: requestban, description: "Solicitar el baneo de un usuario", options: [USUARIO, RAZON_LISTA, DETALLE] },
  unmute: { roles: STAFF, run: unmute, description: "Quitar un mute", options: [USUARIO] },
  unban: { roles: ALTOS, run: unban, description: "Desbanear", options: [USUARIO, RAZON] },
  unwarn: { roles: ALTOS, run: unwarn, description: "Quitar puntos",
    options: [USUARIO, opcion(4, "amount", "Puntos a quitar", { min_value: 1, max_value: 100 }), opcion(3, "reason", "Razón", { required: false })] },
  note: { roles: STAFF, run: note, description: "Nota interna sobre un usuario", options: [USUARIO, opcion(3, "text", "Nota")] },
  delcase: { roles: ALTOS, run: delcase, description: "Borrar un caso y sus puntos",
    options: [USUARIO, opcion(3, "id", "ID del caso (ver /whois)")] },
  mensaje: { roles: STAFF, run: mensaje, description: "Mensaje anónimo del staff por DM",
    options: [opcion(6, "user", "Usuario"), opcion(3, "mensaje", "Mensaje", { max_length: 1500 })] },
  decir: { roles: STAFF, run: decir, description: "El bot dice tu mensaje en este canal",
    options: [opcion(3, "mensaje", "Lo que dirá el bot", { max_length: 2000 })] },
  clear: { roles: STAFF, run: clear, description: "Borrar mensajes de este canal",
    options: [opcion(4, "amount", "Cantidad (1-100)", { min_value: 1, max_value: 100 }), opcion(6, "username", "Solo de este usuario", { required: false })] },
  slowmode: { roles: STAFF, run: slowmode, description: "Modo lento en este canal", options: [opcion(3, "time", "off, 10s, 5m, 1h")] },
  closeall: { roles: ALTOS, run: cambiarCanales, description: "Cerrar los canales" },
  openall: { roles: ALTOS, run: cambiarCanales, description: "Abrir los canales" },
  post: { roles: [ROL_POST], run: post, description: "Publica el enlace de un post en este canal",
    options: [opcion(3, "titulo", "Escribe un título genial", { max_length: 200 }), opcion(3, "link", "Enlace del post que creaste")] },
  ticketembed: { roles: ALTOS, run: ticketembed, description: "Publica el panel de tickets en este canal" },
  closerequest: { roles: [ROL_SOPORTE, ROL_TICKET_ADMIN, ROL_MANAGER], run: closerequest, description: "Solicitar el cierre de este ticket" },
  level: { publico: true, run: (i) => niveles.level(i), description: "Muestra tu nivel o el de otro usuario",
    options: [opcion(6, "user", "Usuario", { required: false })] },
  setlevel: { roles: ALTOS, run: (i) => niveles.setlevel(i), description: "Fijar el nivel de un usuario",
    options: [opcion(6, "user", "Usuario"), opcion(4, "value", "Nivel (0-100)", { min_value: 0, max_value: 100 })] },
  leaderboard: { publico: true, run: (i) => niveles.leaderboard(i), description: "Top 20 de usuarios por nivel" },
  xpevent: { roles: [], publico: true, run: (i) => niveles.evento(i, true), description: "Inicia el evento de XP x2" },
  xpend: { roles: [], publico: true, run: (i) => niveles.evento(i, false), description: "Termina el evento de XP x2" },
};

const COMANDOS = [
  { name: "rules", description: "Publica las reglas del servidor", default_member_permissions: "8" },
  { name: "moderations", description: "Publica la información de moderación", default_member_permissions: "8" },
  { name: "levels", description: "Publica los niveles y roles de color", default_member_permissions: "8" },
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

// ── Niveles y colores ──
const IMAGEN_NIVELES = path.join(__dirname, "Levels.png");

const NIVELES = {
  1: "1585658708812369980",
  5: "1585658708812369981",
  10: "1585658708812369982",
  15: "1585658708812369983",
  20: "1585658708812369984",
  25: "1585658708812369985",
  30: "1585658708812369986",
  40: "1585658708812369987",
  45: "1585658708812369988",
  50: "1585658708812369989",
  60: "1585658708816568525",
  70: "1585658708816568526",
  80: "1585658708816568527",
  90: "1585658708816568528",
  100: "1585658708816568529",
};
const niveles = require("./niveles")({ datos, leerDato, guardarDato, mutes, enCola, celeste, NIVELES });

const NIVEL_COLORES = 10;
const ROLES_CON_COLOR = Object.entries(NIVELES).filter(([n]) => Number(n) >= NIVEL_COLORES).map(([, id]) => id);

const COLORES = [
  { id: "1585658708824686750", nombre: "Azul", emoji: "🔵" },
  { id: "1585658708824686749", nombre: "Gris", emoji: "🩶" },
  { id: "1585658708824686748", nombre: "Café", emoji: "🟤" },
  { id: "1585658708824686747", nombre: "Morado", emoji: "🟣" },
  { id: "1585658708824686746", nombre: "Verde", emoji: "🟢" },
  { id: "1585658708824686745", nombre: "Rosa", emoji: "🩷" },
  { id: "1585658708816568534", nombre: "Lila", emoji: "🪻" },
  { id: "1585658708816568533", nombre: "Durazno", emoji: "🍑" },
  { id: "1585658708816568532", nombre: "Blanco", emoji: "⚪" },
  { id: "1585658708816568531", nombre: "Amarillo", emoji: "🟡" },
  { id: "1585658708816568530", nombre: "Rojo", emoji: "🔴" },
];

const nivel = (n) => `<@&${NIVELES[n]}>`;
const beneficio = (n, detalle) => `${nivel(n)}\n• ${detalle}`;

function textoNiveles() {
  return [
    "> **A medida que participes en el chat, subirás de nivel y desbloquearás nuevos beneficios al alcanzar ciertas metas.**",
    "### 🔹 Beneficios",
    [
      beneficio(1, "Puedes hablar en todos los canales y unirte a canales de voz."),
      beneficio(5, "Puedes enviar imágenes en los canales multimedia y sociales (sin GIFs), reaccionar en los canales de texto y hablar en los canales de voz permitidos."),
      beneficio(10, "Puedes enviar GIFs apropiados en los canales de la comunidad y usar el sistema de colores."),
      beneficio(15, "Sin beneficios adicionales."),
      beneficio(20, "Acceso a un canal de voz exclusivo para nivel 20 o superior."),
      beneficio(25, "Puedes usar el panel de sonidos en los canales de voz."),
      beneficio(30, "Recibes un color exclusivo."),
      beneficio(40, "Recibes un color exclusivo."),
      beneficio(45, "Sin beneficios adicionales."),
      beneficio(50, "Sin beneficios adicionales."),
    ].join("\n\n"),
    "🔹 **Recuerda seguir las reglas del servidor y usar solo GIFs, imágenes y videos que cumplan nuestras normas y los Términos de Servicio de Discord. Estos permisos deben usarse de forma apropiada y relacionada con la conversación. Cualquier abuso puede resultar en moderación a criterio del staff.**",
    "### 🔹 Más niveles",
    "**Estos niveles no dan beneficios adicionales aparte de su rol. El nivel máximo es el 100.**",
    [60, 70, 80, 90, 100].map((n) => `• ${nivel(n)}`).join("\n"),
    "> Puedes ver tu progreso y tu nivel actual con el comando /level en el canal correspondiente.",
    "### 🔹 Mejoras del servidor",
    "• Quienes mejoren el servidor reciben de inmediato el rol **Magical Booster**, con acceso al canal de voz exclusivo de nivel 20+, permiso para publicar imágenes y GIFs, y los demás beneficios de este rol.\n" +
      "• Además, los boosters tienen acceso a degradados de color exclusivos opcionales.",
    "Usa estos beneficios con responsabilidad y respeta las normas de la comunidad.",
    "### 🌟 Roles\n¡Abajo encontrarás los roles opcionales que puedes elegir!",
  ].join("\n\n");
}

const menuColores = () =>
  new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder()
      .setCustomId("color")
      .setPlaceholder("Haz una selección")
      .addOptions(
        ...COLORES.map((c) => ({ label: c.nombre, value: c.id, emoji: c.emoji })),
        { label: "Quitar mi color", value: "ninguno", emoji: "✖️" }
      )
  );

async function enviarNiveles(canal) {
  if (!fs.existsSync(IMAGEN_NIVELES)) throw new Error("Falta el archivo Levels.png junto a index.js");
  await canal.send({
    embeds: [
      celeste().setImage("attachment://Levels.png"),
      celeste().setTitle("🌟 Recompensas por nivel").setDescription(textoNiveles()),
    ],
    files: [new AttachmentBuilder(IMAGEN_NIVELES, { name: "Levels.png" })],
    allowedMentions: { parse: [] },
  });
  await canal.send({
    embeds: [celeste()
      .setTitle("🎨 Roles de color")
      .setDescription(
        `**Nivel ${NIVEL_COLORES}+**\n\n` +
        `¡Alcanza el ${nivel(NIVEL_COLORES)} para desbloquear los colores! Elige tu favorito en el menú de abajo.\n\n` +
        COLORES.map((c) => `${c.emoji} <@&${c.id}> — ${c.nombre}`).join("\n")
      )],
    components: [menuColores()],
    allowedMentions: { parse: [] },
  });
}

// Solo un color a la vez
async function elegirColor(i) {
  const elegido = i.values[0];
  await enCola(i.user.id, async () => {
    const miembro = await i.guild.members.fetch({ user: i.user.id, force: true });
    if (!ROLES_CON_COLOR.some((id) => miembro.roles.cache.has(id)))
      return i.editReply({ content: `Necesitas ser nivel ${NIVEL_COLORES} o superior para usar los colores.` });
    if (mutes[miembro.id]) return i.editReply("No puedes cambiar de color mientras estás silenciado.");

    const color = COLORES.find((c) => c.id === elegido);
    if (color && !i.guild.roles.cache.get(color.id)?.editable)
      return i.editReply("No puedo asignar ese color. Avisa al staff.");

    const quitar = COLORES.map((c) => c.id).filter((id) => id !== elegido && miembro.roles.cache.has(id));
    if (quitar.length) await miembro.roles.remove(quitar);
    if (color && !miembro.roles.cache.has(color.id)) await miembro.roles.add(color.id);

    await i.editReply({
      content: color ? `Ahora tienes el color <@&${color.id}>.` : "Se quitó tu color.",
      allowedMentions: { parse: [] },
    });
  });
}

// ── Filtro de palabras ──
// No guarda nada: detecta, borra, responde y borra la respuesta a los 5 s
const BORRAR_RESPUESTA_MS = 5000;
// Regla para evitar falsos positivos: una palabra con uso normal ("perro", "polla", "inútil",
// "retrasado") no se bloquea sola, solo dentro de una frase ofensiva
// Se escriben en minúsculas y sin tildes (la ñ sí se respeta). Una por coma
const lista = (t) => t.split(",").map((x) => x.trim()).filter(Boolean);
// Une cada inicio con cada final: combinar(["eres un"], ["burro"]) -> "eres un burro"
const combinar = (inicios, finales) => inicios.flatMap((a) => finales.map((b) => `${a} ${b}`));

const PALABRAS = lista(`
  idiota, idiotez, imbecil, imbecilidad, estupido, estupida, estupidez, pendejo, pendeja, pendejada, malparido, malparida,
  hijueputa, hijuepvta, jueputa, hijoputa, hijaputa, hijodeputa, hijadeputa, hijueperra, jueperra, hpta, hdp, hdlgp, hijodelagranputa,
  perra, zorra, puta, puto, putada, putazo, putiza, putear, puteada, emputado, emputada, emputar, reputisima, putisima, putero, putona, putita, putito,
  mierda, mierdero, mierdoso, mierdosa, mierdecilla, comemierda, come mierda, mrd,
  cabron, cabrona, cabronazo, encabronado, encabronada,
  gilipollas, gilipollez, soplapollas, comepollas, pollon,
  mamaguevo, mamahuevo, mamagueva, mamabicho, mamavergas, mamaverga, mamapollas, mamada, lamehuevos, lameculos, chupapollas, chupavergas, chupamela,
  maricon, maricona, marica, mariconada, mariquita de mierda, 
  gonorrea, gonorriento, gonorrienta, careverga, carechimba, caremonda, carepicha, careculo, caraculo, carapolla, mondongudo de mierda,
  verga, vergazo, vergon, vrg, alv,
  culero, culera, culiao, culiado, culiada, culear, culiar, qliao, qlo,
  pelotudo, pelotuda, boludo, boluda, boludez, forro de mierda, conchudo, conchuda, conchetumare, conchesumare, conchatumadre, conchetumadre, ctm, csm, ptm, ptmr, chtm,
  tarado, tarada, subnormal, mongolico, mongolica, retrasado mental, retrasada mental, anormal de mierda,
  desgraciado, desgraciada, infeliz de mierda, baboso de mierda,
  huevon, huevona, guevon, guevona, weon, weona, aweonao, ahuevonado, aguevado,
  chingar, chingada, chingado, chingadera, chingon, chingas, chinga tu madre, chingatumadre,
  pinche puto, verguiza, verguero,
  zunga de mierda, picha, pichula, poronga, pene, penes, vagina, vulva, clitoris, testiculos de mierda, escroto, semen, eyacular, eyaculacion,
  culo, culon, culona, tetas, tetona, nalgona, coño, coñazo, joder, jodete, jodanse, jodido, jodida,
  follar, follada, follame, follando, follador, masturbar, masturbate, masturbacion, masturbarse, masturbando, pajero, pajillero,
  porno, pornografia, pornografico, hentai, xvideos, pornhub, xnxx, onlyfans, orgasmo, orgia, prostituta, prostituto, ramera, fulana de mierda, perra de mierda,
  cachondo, cachonda, calenton de mierda, pedofilo, pedofila, pederasta,
  sudaca, negrata, veneco, veneca, travelo, marimacho, 
  nigger, nigga, faggot, fag, retarded, tranny, chink,
  fuck, fucking, fucker, fucked, motherfucker, fck, fuk, shit, bullshit, shitty, bitch, btch, asshole, dumbass, jackass, bastard,
  dickhead, cocksucker, pussy, whore, slut, cunt, wtf, stfu, gtfo, kys,
  idiotazo, imbecilazo, pendejete, pendejazo, pendejear, tontopollas, gilipuertas, mentecato, zopenco, cenutrio, ceporro, botarate,
  gaznapiro, berzotas, cretino, cretina, zoquete, mequetrefe, mamarracho, mamarracha, malnacido, malnacida,
  pirobo, piroba, culicagado, culicagada, carechimbo, carechucha, pichurria, hijueputez, malparidez, huevonazo, guevonada,
  lambeculos, lameculo, chupamedias, chupaverga, comevergas, tragaleche, chupamelo, mamamela,
  cagada, cagar, cagon, cagona, sorete, orto, chota, trolo, trola, wea, weas, cerote, coñoemadre, conchasumare, csmr,
  la concha de la lora, concha tu madre, no mames, nomames, chingue, chinguen, chinguese, chingaquedito, culerada, vergudo,
  singar, mamaguebo, mogolico, mogolica, mongolo, sidoso, sidosa, joto, machorra, muerdealmohadas, sopanucas, niga,
  felacion, cunnilingus, sodomia, sodomizar, zoofilia, necrofilia, dildo, nudes, blowjob, handjob, cumshot, creampie, gangbang, milf, bdsm
`);

// Palabras que solas son normales, pero dirigidas a alguien son un insulto
const APODOS_EL = lista(`inutil, estorbo, fracasado, perdedor, payaso, ridiculo, patetico, asqueroso, cerdo, puerco, marrano, burro,
  perro, zorro, sapo, rata, gusano, parasito, lacra, despojo, engendro, aborto, adefesio, esperpento, mediocre, ignorante, analfabeto,
  bruto, tonto, retrasado, mongol, enfermo de mierda, maldito, miserable, don nadie, bueno para nada, cero a la izquierda, mantenido,
  arrastrado, lambon, lamebotas, sinverguenza, baboso, tarugo, zoquete, cretino, majadero, mequetrefe, pelmazo, papanatas, mamarracho, malnacido`);
const APODOS_ELLA = lista(`inutil, fracasada, perdedora, payasa, ridicula, patetica, asquerosa, cerda, puerca, marrana, burra,
  perra, zorra, sapa, rata, gusana, parasita, lacra, engendra, aborto, adefesio, mediocre, ignorante, analfabeta, bruta, tonta, retrasada,
  maldita, miserable, don nadie, buena para nada, cero a la izquierda, mantenida, arrastrada, lambona, sinverguenza, babosa, cretina,
  mamarracha, malnacida, cualquiera, regalada, facil, golfa`);
const BASURA = lista(`basura, porqueria, escoria, plaga, desgracia, verguenza, decepcion, mugre`);

const FRASES = [
  ...combinar(["eres un", "sos un", "eres tan", "maldito"], APODOS_EL),
  ...combinar(["eres una", "sos una", "maldita"], APODOS_ELLA),
  ...combinar(["eres una", "sos una", "pedazo de"], BASURA),
  ...combinar(["te voy a", "te vamos a", "voy a", "vamos a"], lista(`matarte, apuñalarte, ahorcarte, violarte, golpearte, partirte la cara, romperte la cara`))
    .filter((f) => !f.startsWith("te ")),
  ...combinar(["te voy a", "te vamos a"], lista(`matar, apuñalar, ahorcar, violar, golpear, linchar, partir la cara, romper la cara,
    romper la madre, partir la madre, dar una paliza, hacer daño, doxear, doxxear, hackear la cuenta`)),
  ...combinar(["ojala te", "ojala se te"], lista(`mueras, maten, atropellen, muera la familia`)),
  ...lista(`
    mereces morir, deberias morirte, deberias suicidarte, suicidate, matate, muerete, anda a morir, vete a morir, cortate las venas,
    tirate de un puente, nadie te extrañaria, el mundo estaria mejor sin ti,
    no sirves para nada, no sirves ni para, no vales nada, no vales para nada, nadie te quiere, nadie te soporta, a nadie le importas,
    nadie te aguanta, por eso no tienes amigos, das asco, me das asco, que asco de persona, que persona tan patetica,
    das verguenza, me das verguenza, no tienes cerebro, te falta cerebro, te falta inteligencia,
    callate la boca, cierra el hocico, cierra el pico idiota, cierra la jeta, callate perro, callate perra, largate de aqui,
    vete del servidor, no te queremos aqui, nadie te quiere aqui, ojala desaparezcas, ojala te calles,
    tu mama es una zorra, tu madre es una zorra, tu mama es una perra, tu madre es una perra, la madre que te pario, tu puta madre,
    hijo de perra, hija de perra, hijo de la gran perra, negro asqueroso, negra asquerosa, indio asqueroso, india asquerosa,
    gordo asqueroso, gorda asquerosa, gordo de mierda, feo asqueroso, fea asquerosa, muerto de hambre, vete a tu pais,
    das asco por ser diferente, chupame un huevo, chupame el pito, chupa mi pene, vete a chuparla, mandame nudes, manda nudes,
    pasa nudes, pasa el pack, manda el pack, manda fotos desnuda, manda fotos desnudo, quiero cogerte, te voy a coger, me la pelas,
    me la suda, me importa un carajo, vete al carajo, vete al diablo maldito, go die, kill yourself
  `),
];

// ── Sexuales por país (Latinoamérica) ──
// Fuera a propósito por tener uso normal: pájaro, paloma, bicho, chile, pico, pito, concha, coger, tirar,
// rapar, cachar, chocho, cuca, toto, pechos, senos, arrecho. Algunas solo cuentan dentro de una frase
const SEXUALES = lista(`
  sexo, sexting, sexy, tener sexo, coito, fornicar, fornicando, fornicacion, copular, ereccion, condon,
  pinga, pingon, pija, pijudo, picho, verga parada, miembro viril, huevos peludos, cojones,
  chichis, bubis, boobs, pezon, pezones, tetas grandes, panocha, crica, chichar, chichando, chichamos,
  garchar, garchando, garche, garchamos, chimar, chimando, singando, singamos, culeando, culiando, culiame, culeame,
  cogeme, cojeme, te quiero coger, quiero coger contigo, vamos a coger, vamos a culiar, vamos a culear, vamos a follar,
  quiero tirar contigo, vamos a rapar contigo, echar un polvo, echamos un polvo, mojar la chaucha,
  mamame, mamala, mamarla, mamada de, chupame el pene, chupame la pinga, chupame la pija, chupame el pico, chupa el pico,
  chupame las bolas, mamame las bolas, metemela, metertela, hacerme una paja, hacerte una paja, me hice una paja,
  jalarmela, jalartela, jalarsela, masturbandome, masturbandote,
  encuerate, empelotate, desnudate, quitate la ropa, sexo oral, sexo anal, foto desnudo, foto desnuda, fotos desnudas,
  burdel, prostibulo, teibolera, stripper, desnudista, porn, horny, nude, naked, dick pic, send nudes
`);

// ── Discriminatorias ──
// "gay", "lesbiana", "trans", "autista" o "negro" no son insultos: solo cuentan dentro de una frase ofensiva
const DISCRIMINATORIAS = [
  ...lista(`marica, maricona, maricon, marika, marikon, mariconzon, joto, jotito, jotita, maraco, cochon, trava, travuco, travelo,
    marimacha, marimacho, machorra, sidoso, sidosa, mongolito, mongolita, mogolico, mogolica, naco, naca, flaite, villero, villera,
    patarrajado, patarrajada, indiorante, cabecita negra, sudaca, negrata, veneco, veneca, dyke, faggot, tranny`),
  ...combinar(["eres un", "eres una", "sos un", "sos una", "maldito", "maldita", "pinche"],
    lista(`mariquita, tortillera, lencha, playo, simio, autista, down, lisiado, lisiada, tullido, tullida`)),
  ...lista(`vuelve a tu selva, regresate a tu pais, negro inmundo, negra inmunda, indio inmundo, india inmunda,
    pareces un mono negro, los gays dan asco, odio a los gays, odio a los negros, odio a los indios, los negros dan asco`),
];

// ── Permitidas ──
// Expresiones leves que no afectan a nadie de forma grave. Para permitir otra, agrégala aquí
const PERMITIDAS = lista(`
  wtf, shit, bullshit, shitty, joder, jodido, jodida, cojones, cagada, cagar, cagon, cagona, wea, weas, no mames, nomames,
  tonto, tonta, bobo, boba, bruto, bruta, burro, burra, payaso, payasa, ridiculo, ridicula, patetico, patetica,
  ignorante, analfabeto, analfabeta, baboso, babosa, cretino, cretina, mamarracho, mamarracha, majadero, mequetrefe, pelmazo,
  papanatas, tarugo, zoquete, mentecato, zopenco, cenutrio, ceporro, botarate, gaznapiro, berzotas
`);
// También cubre las frases que terminan en una palabra permitida ("eres un payaso")
const permitida = (p) => PERMITIDAS.some((x) => p === x || p.endsWith(` ${x}`));

// ── Diminutivos, aumentativos y superlativos ──
// Solo de raíces seguras: "perrita", "zorrito", "mariquita" o "penita" son palabras normales y no se generan
const RAICES = lista(`idiota, estupido, estupida, pendejo, pendeja, puta, puto, mierda, cabron, cabrona, verga, culero, culera,
  pelotudo, pelotuda, boludo, boluda, tarado, tarada, huevon, huevona, guevon, weon, weona, malparido, malparida, hijueputa,
  gonorrea, gilipolla, mamon, maricon, desgraciado, desgraciada, pirobo, piroba, sorete,
  subnormal, imbecil, coño, pajero, culiado, culiao, zunga de mierd, chingad, putead, mongolico, mongolica, pinga, pija`);
// Variantes que no salen con la regla general
const VARIANTES = lista(`
  idiotita, idiotilla, idiotazo, idiotaza, idiotisimo, idiotisima, imbecilito, imbecilita, imbecilazo, imbecilaza,
  estupidisimo, estupidisima, subnormalito, subnormalita, cabroncito, cabroncita, cabroncillo, cabroncete, mariconcito, mariconzuelo,
  mariconazo, huevoncito, huevoncita, huevonazo, weoncito, mamoncito, soretito, coñito, coñete, joputa, joeputa,
  hijueputica, hijueputita, hijueputazo, hijueputisimo, malparidito, malparidita, gonorreita, pendejete, pendejote, putilla, putillas,
  putica, putico, putuelo, putisimo, putaza, mierdica, mierdota, mierdecita, vergota, verguita, culito, culazo, culazos,
  culote de mierda, tetitas, tetotas, tetazas, penecito, pollon, pollona, pollaza, vaginita, nalgota, pichita, pichulita,
  gilipuertas, gilipollitas, tontopollas, pelotudito, taradito, taradita, imbecilin, estupidin, idiotin,
  follamigo, folladita, chingadito, chingaderita, culerito, culerita, perrazo de mierda
`);
const esRaizVocal = (r) => /[oa]$/.test(r);
const DERIVADAS = RAICES.filter(esRaizVocal).flatMap((r) => {
  const base = r.slice(0, -1);
  const a = r.endsWith("a");
  // "verga" -> "verguita": la g necesita u antes de la i
  const ante = base.endsWith("g") ? `${base}u` : base.endsWith("c") ? `${base.slice(0, -1)}qu` : base;
  return (a ? ["ita", "illa"] : ["ito", "illo"]).map((f) => ante + f)
    .concat((a ? ["ota", "aza", "isima"] : ["ote", "azo", "isimo"]).map((f) => (f.startsWith("i") ? ante : base) + f));
});

// Sin repetidos y sin las permitidas
const PROHIBIDAS = [...new Set([...PALABRAS, ...SEXUALES, ...DISCRIMINATORIAS, ...VARIANTES, ...DERIVADAS, ...FRASES])]
  .filter((p) => !permitida(p));

// Minúsculas, sin tildes, sin trucos tipo "m13rd4" o "i d i o t a"
function normalizar(t) {
  return t
    .replace(/https?:\/\/\S+|<a?:\w+:\d+>|<[@#][!&]?\d+>/g, " ")
    .toLowerCase()
    .normalize("NFC").replace(/ñ/g, "\u0001")
    .normalize("NFD").replace(/\p{M}/gu, "").replace(/\u0001/g, "ñ")
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
    // Números y símbolos como letras, solo en palabras que ya tienen letras
    .replace(/[\p{L}\p{N}@$]+/gu, (p) => (/\p{L}/u.test(p)
      ? p.replace(/[013457@$]/g, (c) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", $: "s" })[c])
      : p))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    // Junta letras separadas
    .replace(/(?<![\p{L}\p{N}])(?:\p{L} ){2,}\p{L}(?![\p{L}\p{N}])/gu, (p) => p.replace(/ /g, ""))
    .trim();
}

// Permite letras repetidas ("idiooota") sin confundir "pero" con "perro"
const patron = (frase) =>
  frase.split(" ").map((p) => p.replace(/(.)\1*/g, (g, c) => (g.length > 1 ? `${c}{${g.length},}` : `${c}+`))).join(" ") +
  (frase.includes(" ") ? "" : "(?:e?s)?"); // plurales de palabras sueltas

// Las frases no cuentan si van negadas ("no eres un inútil"); las palabras sueltas siempre cuentan
const unir = (l) => l.map(patron).join("|");
const sueltas = PROHIBIDAS.filter((p) => !FRASES.includes(p));
const FILTRO = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:(?:${unir(sueltas)})|(?<!(?<![\\p{L}\\p{N}])(?:no|nunca) )(?:${unir(FRASES.filter((p) => !permitida(p)))}))(?![\\p{L}\\p{N}])`, "u");

const RESPUESTAS = [
  "No deberías decir eso! piu 💛",
  "Ups, parece que vi algo por ahí, piu 💛",
  "Ay, ese teclado amaneció bravo hoy, piu 💛",
  "Qué vocabulario tan... creativo. Mejor no, piu 💛",
  "Mis plumitas se erizaron, piu 💛",
  "Eso no estaba en el diccionario del vecindario, piu 💛",
  "Voy a fingir que no leí eso. Mentira, sí lo leí, piu 💛",
  "Qué elegancia la de Francia... ah no, piu 💛",
  "Ese mensaje se fue a volar sin regreso, piu 💛",
  "Intenta otra vez, pero en modo bonito, piu 💛",
  "Me lo comí como si fuera una semillita. Sabía feo, piu 💛",
  "Uy, qué palabrita. ¿La practicas frente al espejo?, piu 💛",
  "Soy un pollito, no estoy listo para escuchar eso, piu 💛",
  "Borrado. De nada, piu 💛",
  "Tu mensaje tropezó y se cayó a la basura, piu 💛",
  "Aquí hablamos con cariño, aunque cueste, piu 💛",
  "Qué poético. Lástima que lo borré, piu 💛",
  "Creo que se te escapó un pensamiento, piu 💛",
  "Alerta de boquita traviesa, piu 💛",
  "Eso sonó mejor en tu cabeza, ¿verdad?, piu 💛",
  "Ni mi abuela gallina habla así, piu 💛",
  "Respira, toma agüita y vuelve a escribir, piu 💛",
  "Qué fuerte amaneció el chat, piu 💛",
  "Lo siento, ese mensaje no pasó el control de ternura, piu 💛",
  "Palabra detectada. Misión pollito completada, piu 💛",
  "¿Besas a tu pollito con ese pico?, piu 💛",
  "Ajá, muy bonito. Ahora sin eso, piu 💛",
  "Se te cayó la educación, recógela, piu 💛",
  "Mejor guardemos esa palabra bajo siete llaves, piu 💛",
  "Pío pío, traducción: eso no, piu 💛",
  "Tan lindo que escribes cuando quieres, hoy no quisiste, piu 💛",
  "Ese mensaje venía con picante de más, piu 💛",
  "Uy no, qué pena con los vecinos, piu 💛",
  "Hice como que no vi nada y lo borré, piu 💛",
  "Tu teclado necesita un baño de burbujas, piu 💛",
  "Cambiemos esa palabra por algo como 'panquecito', piu 💛",
  "Vi eso. Los pollitos lo vemos todo, piu 💛",
  "Qué manera tan original de no ser amable, piu 💛",
  "Ese no era el canal para eso. Ninguno lo es, piu 💛",
  "Mi huevito casi se rompe del susto, piu 💛",
  "Ups, mensaje extraviado en el gallinero, piu 💛",
  "Con calma, campeón del vocabulario, piu 💛",
  "Aplausos por la creatividad, abucheos por la palabra, piu 💛",
  "Eso se queda entre tú, yo y la papelera, piu 💛",
  "El filtro del pollito nunca duerme, piu 💛",
  "Qué tal si mejor mandas un corazoncito, piu 💛",
  "Cuidado, que las paredes del vecindario escuchan, piu 💛",
  "Esa palabra está castigada en un rincón, piu 💛",
  "Te lo borré antes de que te arrepintieras, piu 💛",
  "Picotazo de advertencia: habla bonito, piu 💛",
];

// Devuelve true si el mensaje tenía algo prohibido
async function filtrar(m) {
  if (!m.guildId || m.system || !m.author || m.author.bot || !m.content) return false;
  if (!FILTRO.test(normalizar(m.content))) return false;
  try {
    await m.delete();
  } catch (e) {
    console.error("[Filtro]", e.message); // suele ser falta del permiso Gestionar mensajes
    return true;
  }
  const respuesta = RESPUESTAS[Math.floor(Math.random() * RESPUESTAS.length)];
  const aviso = await m.channel.send({
    content: `<@${m.author.id}> ${respuesta}`,
    allowedMentions: { users: [m.author.id] },
  });
  setTimeout(() => aviso.delete().catch(() => {}), BORRAR_RESPUESTA_MS);
  return true;
}

// ── Anti-spam ──
// 5 mensajes o más en 5 segundos: se borran desde el quinto. Solo se guarda en memoria
const SPAM_MENSAJES = 5;
const SPAM_VENTANA_MS = 5000;
const recientes = new Map(); // { userId: { tiempos, avisado } }
const RESPUESTAS_SPAM = [
  "Frena esos deditos, piu 💛",
  "¿Te pagan por mensaje?, piu 💛",
  "Respira entre mensaje y mensaje, piu 💛",
  "El teclado pidió vacaciones, piu 💛",
  "Uno a la vez, velocista, piu 💛",
  "Mis alitas no leen tan rápido, piu 💛",
  "Qué afán tan grande, piu 💛",
  "¿Todo eso no cabía en uno?, piu 💛",
  "Modo metralleta desactivado, piu 💛",
  "El chat no se va a ir, piu 💛",
  "Guarda algo para mañana, piu 💛",
  "Récord mundial... de spam, piu 💛",
  "Menos ráfaga, más calma, piu 💛",
  "Ya te leímos, prometido, piu 💛",
  "Uy, se te pegó el Enter, piu 💛",
];

// Devuelve true si el mensaje era spam
async function antiSpam(m) {
  if (!m.guildId || m.system || m.author.bot) return false;
  const dato = recientes.get(m.author.id) || { tiempos: [], avisado: 0 };
  const ahora = m.createdTimestamp;
  dato.tiempos = [...dato.tiempos.filter((t) => ahora - t < SPAM_VENTANA_MS), ahora];
  recientes.set(m.author.id, dato);
  if (dato.tiempos.length < SPAM_MENSAJES) return false;

  await m.delete().catch((e) => console.error("[Spam]", e.message));
  // Un solo aviso por ráfaga, para que el bot no haga spam también
  if (ahora - dato.avisado < SPAM_VENTANA_MS) return true;
  dato.avisado = ahora;
  const respuesta = RESPUESTAS_SPAM[Math.floor(Math.random() * RESPUESTAS_SPAM.length)];
  const aviso = await m.channel.send({ content: `<@${m.author.id}> ${respuesta}`, allowedMentions: { users: [m.author.id] } });
  setTimeout(() => aviso.delete().catch(() => {}), BORRAR_RESPUESTA_MS);
  return true;
}

// Limpia cada minuto a quienes ya no están escribiendo
setInterval(() => {
  for (const [id, d] of recientes) if (Date.now() - d.tiempos.at(-1) > 60000) recientes.delete(id);
}, 60000).unref();

// ── Discord ──
client.on(Events.InteractionCreate, async (i) => {
  // Sugerencias mientras se escribe la razón
  if (i.isAutocomplete())
    return void i.respond(razones.sugerir(i.options.getFocused())).catch((e) => console.error("[Sugerencias]", e.message));
  console.log("[Interacción]", i.customId ?? i.commandName, Date.now() - i.createdTimestamp, "ms");
  try {
    if (i.isChatInputCommand()) {
      if (["rules", "moderations", "levels"].includes(i.commandName)) {
        if (!i.memberPermissions?.has("Administrator") && !esOwner(i.member)) return await i.reply({ content: "Solo administradores.", flags: oculto });
        await i.deferReply({ flags: oculto });
        if (i.commandName === "rules") await enviarReglas(await client.channels.fetch(CANAL_REGLAS));
        else if (i.commandName === "moderations") await enviarModeracion(i.channel);
        else await enviarNiveles(i.channel);
        return await i.editReply("Mensaje publicado.");
      }
      const comando = COMANDOS_MOD[i.commandName];
      if (!comando) return;
      if (comando.roles && !esOwner(i.member) && !comando.roles.some((id) => i.member.roles.cache.has(id)))
        return await i.reply({ content: "No tienes permiso.", flags: oculto });
      await i.deferReply(comando.publico ? {} : { flags: oculto });
      return await comando.run(i);
    }

    if (i.isStringSelectMenu() && i.customId === "ticket_tipo") {
      if (leerTicket(i.user.id)) await i.reply({ content: "Ya tienes un ticket abierto. Escríbeme por DM para continuar.", flags: oculto });
      else await i.showModal(formulario(i.values[0]));
      // Reinicia el menú para poder volver a elegir la misma opción
      return void i.message.edit(panelTickets()).catch(() => {});
    }

    if (i.isModalSubmit() && i.customId.startsWith("ticket_form:")) {
      await i.deferReply({ flags: oculto });
      return await crearTicket(i, i.customId.split(":")[1]);
    }

    if (i.isButton() && ["cierre_ok", "cierre_no"].includes(i.customId)) {
      await i.deferReply({ flags: oculto });
      return await resolverCierre(i);
    }

    if (i.isButton() && /^ban_(ok|no):/.test(i.customId)) {
      await i.deferReply({ flags: oculto });
      return await resolverBan(i);
    }

    if (i.isButton() && ["rev_ok", "rev_mejorar"].includes(i.customId)) {
      await i.deferReply({ flags: oculto });
      return await revisarRegistro(i);
    }

    if (i.isStringSelectMenu() && i.customId === "color") {
      await i.deferReply({ flags: oculto });
      // Reinicia el menú para poder volver a elegir la misma opción
      i.message.edit({ components: [menuColores()] }).catch(() => {});
      return await elegirColor(i);
    }

    if (i.isButton() && i.customId === "mis_puntos") {
      await i.deferReply({ flags: oculto });
      return await i.editReply(`Tienes **${leerPuntos(i.user.id)}** puntos. Al llegar a ${PUNTOS_BAN} el equipo revisa un posible ban.`);
    }
  } catch (e) {
    console.error(e);
    const aviso = { content: "Error: " + e.message, flags: oculto };
    await (i.deferred || i.replied ? i.followUp(aviso) : i.reply(aviso)).catch(() => {});
  }
});

client.on(Events.MessageCreate, (m) => mensajeTicket(m).catch((e) => console.error("[Ticket]", e.message)));
client.on(Events.MessageCreate, async (m) => {
  if (buscarTicket(m.channelId)) return; // en los tickets no, para que no se mezcle
  // Un mensaje borrado por spam o por el filtro no da XP ni activa al pollito
  if (await antiSpam(m).catch((e) => console.error("[Spam]", e.message))) return;
  if (await filtrar(m).catch((e) => console.error("[Filtro]", e.message))) return;
  pollito(m).catch((e) => console.error("[Pollito]", e.message));
  niveles.ganarXp(m).catch((e) => console.error("[Niveles]", e.message));
});
// También revisa los mensajes editados, para que no se salten el filtro
client.on(Events.MessageUpdate, (_antes, m) => {
  if (buscarTicket(m.channelId)) return;
  filtrar(m).catch((e) => console.error("[Filtro]", e.message));
});

// Si alguien borra el canal a mano, el ticket queda cerrado
client.on(Events.ChannelDelete, (canal) => {
  const userId = buscarTicket(canal.id);
  if (userId) guardarTicket(userId, null);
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

// ── Web (para que el hosting vea el servicio activo) ──
http.createServer((_q, res) => res.end("ModBot activo"))
  .listen(env.PORT || 3000, () => console.log("Servidor web listo"));

// ── Diagnóstico: comprueba si Discord acepta el token y la IP del servidor ──
async function diagnosticar() {
  try {
    const respuesta = await fetch("https://discord.com/api/v10/gateway/bot", {
      headers: { authorization: `Bot ${env.DISCORD_TOKEN}` },
      signal: AbortSignal.timeout(15000),
    });
    const cuerpo = await respuesta.text();
    console.log("[Diag] Estado:", respuesta.status);
    console.log("[Diag] Reintentar en (segundos):", respuesta.headers.get("retry-after"));
    console.log("[Diag] Respuesta:", cuerpo.slice(0, 400));
  } catch (error) {
    console.log("[Diag] No se pudo contactar a Discord:", error.message);
  }
}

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
// Antes de apagarse, termina de guardar lo pendiente
process.on("SIGTERM", () => escritura.finally(() => process.exit(0)));

// Si no se pueden cargar los datos, el bot no arranca (para no trabajar con datos vacíos)
cargarDatos()
  .then(diagnosticar)
  .then(conectar)
  .catch((e) => { console.error("[Datos]", e.message); process.exit(1); });

