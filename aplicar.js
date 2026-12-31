// Ejecuta "node aplicar.js" en la carpeta de tu index.js. Guarda una copia en index.backup.js
const fs = require("fs");
const original = fs.readFileSync("index.js", "utf8");
if (original.includes('require("./razones")')) { console.log("Los cambios ya están aplicados."); process.exit(0); }
const yo = fs.readFileSync(__filename, "utf8").replace(/\r\n/g, "\n");
let codigo = original.replace(/\r\n/g, "\n");

const bloques = [...yo.matchAll(/^@@(CAMBIAR|TRAMO)\n([\s\S]*?)\n@@POR\n([\s\S]*?)\n@@FIN$/gm)];
for (const [, tipo, buscar, nuevo] of bloques) {
  // TRAMO: desde la primera línea (incluida) hasta la segunda (sin incluir)
  const [inicio, fin] = tipo === "TRAMO" ? buscar.split("\n@@HASTA\n") : [buscar];
  const a = codigo.indexOf(inicio);
  const b = fin ? codigo.indexOf(fin, a) : a + inicio.length;
  if (a < 0 || b < 0 || codigo.indexOf(inicio, a + 1) >= 0) {
    console.error(`No se cambió nada. No encontré (o está repetido):\n${inicio}`);
    process.exit(1);
  }
  codigo = codigo.slice(0, a) + nuevo + (fin ? "\n\n" : "") + codigo.slice(b);
}
fs.writeFileSync("index.backup.js", original);
fs.writeFileSync("index.js", codigo);
console.log(`Listo: ${bloques.length} cambios aplicados.`);

/*
@@CAMBIAR
const pollito = require("./pollito");
@@POR
const pollito = require("./pollito");
const razones = require("./razones");
@@FIN
@@CAMBIAR
const botonesRevision = () =>
@@POR
// Copia los últimos mensajes a un archivo antes de borrarlos (los tickets no se tocan)
async function copiaMensajes(guildId, userId) {
  const embed = celeste().setTitle("🗑️ Mensajes eliminados");
  try {
    const mensajes = (await buscarMensajes(guildId, userId)).filter((m) =>
      !buscarTicket(m.channel_id) && client.channels.cache.get(m.channel_id)?.parentId !== CATEGORIA_TICKETS);
    if (!mensajes.length) return { embed: embed.setDescription("No se encontraron mensajes."), files: [], mensajes };
    const copia = mensajes.map((m) => {
      const canal = client.channels.cache.get(m.channel_id)?.name || m.channel_id;
      const archivos = (m.attachments || []).map((a) => `[archivo: ${a.filename}]`).join(" ");
      return `${m.timestamp} #${canal}\n${m.content || ""} ${archivos}`.trim();
    }).join("\n\n");
    return {
      embed: embed.setDescription(`Se guardó una copia de ${mensajes.length} mensajes en el archivo adjunto y se eliminan del servidor.`),
      files: [new AttachmentBuilder(Buffer.from(copia, "utf8"), { name: `mensajes-${userId}.txt` })],
      mensajes,
    };
  } catch (e) {
    console.error("[Mensajes]", e.message);
    return { embed: embed.setDescription("⚠️ No se pudieron cargar los mensajes. No se borró nada."), files: [], mensajes: [] };
  }
}

async function borrarMensajes(mensajes) {
  for (const m of mensajes)
    await client.rest.delete(`/channels/${m.channel_id}/messages/${m.id}`)
      .catch((e) => console.error("[Borrar]", e.message));
}

const botonesRevision = () =>
@@FIN
@@TRAMO
async function registrar(i, titulo, campos, sancionado) {
@@HASTA
async function revisarRegistro(i) {
@@POR
async function registrar(i, titulo, campos, sancionado, borrar = false) {
  try {
    const embeds = [celeste().setTitle(titulo).addFields(
      ...campos.map(([name, value]) => ({ name, value: String(value).slice(0, 1024) })),
      { name: "Staff", value: `<@${i.user.id}> (${i.user.username})` },
      { name: "Usado en", value: `<#${i.channelId}>` }
    ).setTimestamp()];
    const copia = sancionado && borrar ? await copiaMensajes(i.guild.id, sancionado) : null;
    if (copia) embeds.push(copia.embed);
    else if (sancionado) embeds.push(await embedMensajes(i.guild.id, sancionado));
    await enviar(CANAL_LOG_MOD, {
      content: ALTOS.map((id) => `<@&${id}>`).join(" "),
      embeds,
      files: copia?.files ?? [],
      components: sancionado ? [botonesRevision()] : [],
      allowedMentions: { roles: ALTOS },
    });
    // Solo se borra si la copia ya quedó guardada en el registro
    if (copia) await borrarMensajes(copia.mensajes);
    return true;
  } catch (e) {
    console.error("[Log]", e.message);
    return false;
  }
}
@@FIN
@@CAMBIAR
  const reason = i.options.getString("reason", true).slice(0, 900);
  // Si repiten a alguien, solo se sanciona una vez
@@POR
  const clave = i.options.getString("reason", true);
  const detalle = i.options.getString("detail")?.trim().slice(0, 700);
  if (!razones.existe(clave)) return i.editReply("Elige una razón de la lista.");
  if (clave === "otro" && !detalle) return i.editReply("Si eliges «Otro», escribe la razón en `detail`.");
  const reason = razones.corta(clave, detalle);
  const largo = razones.larga(clave, tipo, detalle, LINK_CONTACTO);
  // Si repiten a alguien, solo se sanciona una vez
@@FIN
@@CAMBIAR
      resultados.push(await sancionarUsuario(i, usuario, tipo, reason, minutos));
@@POR
      resultados.push(await sancionarUsuario(i, usuario, tipo, reason, minutos, largo));
@@FIN
@@CAMBIAR
async function sancionarUsuario(i, usuario, tipo, reason, minutos) {
@@POR
async function sancionarUsuario(i, usuario, tipo, reason, minutos, largo) {
@@FIN
@@CAMBIAR
  if (tipo === "verbalwarn") return advertirVerbal(i, usuario, reason);
@@POR
  if (tipo === "verbalwarn") return advertirVerbal(i, usuario, reason, largo);
@@FIN
@@CAMBIAR
    const aviso = (lineas) => avisoModeracion(i.guild, lineas, reason);
@@POR
    const aviso = (lineas) => mensajeSancion(`${largo}\n\n${lineas}`);
@@FIN
@@CAMBIAR
`Llegó a ${total} puntos. ${reason}`.slice(0, 900), puntosDM);
@@POR
`Llegó a ${total} puntos. ${reason}`.slice(0, 900), `${puntosDM}\n\n${largo}`);
@@FIN
@@CAMBIAR
    ], usuario.id);

    return {
      id: usuario.id,
      solicitado,
@@POR
    ], usuario.id, true);

    return {
      id: usuario.id,
      solicitado,
@@FIN
@@CAMBIAR
function advertirVerbal(i, usuario, reason) {
@@POR
function advertirVerbal(i, usuario, reason, largo) {
@@FIN
@@CAMBIAR
    const dm = await mandarDM(usuario, avisoModeracion(i.guild, "Has recibido una **advertencia verbal**.", reason));
@@POR
    const dm = await mandarDM(usuario, mensajeSancion(`${largo}\n\n-# Advertencia verbal`));
@@FIN
@@CAMBIAR
const RAZON = opcion(3, "reason", "Razón");
@@POR
const RAZON = opcion(3, "reason", "Razón");
const RAZON_LISTA = opcion(3, "reason", "Escribe para buscar la razón", { autocomplete: true });
const DETALLE = opcion(3, "detail", "Detalle extra (obligatorio si eliges Otro)", { required: false, max_length: 700 });
@@FIN
@@TRAMO
  warn: { roles: STAFF, run: sancionar,
@@HASTA
  requestban: { roles: STAFF,
@@POR
  warn: { roles: STAFF, run: sancionar, description: "Advertir hasta a 5 usuarios (+1 punto)",
    options: [USUARIO, RAZON_LISTA, DETALLE, ...OPCIONES_USUARIO.slice(1).map((n) => opcion(6, n, "Otro usuario", { required: false }))] },
  verbalwarn: { roles: STAFF, run: sancionar, description: "Advertencia verbal a hasta 5 usuarios (sin puntos)",
    options: [opcion(6, "user", "Usuario"), RAZON_LISTA, DETALLE, ...OPCIONES_VERBAL.slice(1).map((n) => opcion(6, n, "Otro usuario", { required: false }))] },
  mute: { roles: STAFF, run: sancionar, description: "Silenciar (+2 puntos)",
    options: [USUARIO, opcion(3, "time", "Ejemplo: 10m, 2h, 1d"), RAZON_LISTA, DETALLE] },
@@FIN
@@CAMBIAR
client.on(Events.InteractionCreate, async (i) => {
@@POR
client.on(Events.InteractionCreate, async (i) => {
  // Lista de razones mientras el moderador escribe
  if (i.isAutocomplete())
    return void i.respond(razones.sugerir(i.options.getFocused())).catch((e) => console.error("[Razones]", e.message));
@@FIN
*/
