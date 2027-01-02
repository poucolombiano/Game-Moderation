// Actualiza index.js: separa los registros en dos canales. Uso: node actualizar.js
const fs = require("fs");
const path = require("path");

const archivo = path.join(__dirname, "index.js");
const codigo = fs.readFileSync(archivo, "utf8");
const inicio = codigo.indexOf("// Registro en el canal de logs, etiquetando");
const fin = codigo.indexOf("async function revisarRegistro");
if (inicio < 0 || fin < inicio) {
  console.error("No encontré la función registrar original. No se cambió nada.");
  process.exit(1);
}

const nuevo = `// Registro en los canales de logs: las sanciones van a CANAL_LOG_MOD y lo demás a CANAL_LOG_GENERAL.
// Con "sancionado" se añaden sus últimos mensajes y los botones de revisión
const CANAL_LOG_GENERAL = "1585658709886111964";
const TITULOS_SANCION = ["/warn", "/mute", "/requestban", "/unmute"];
const TITULOS_CON_PING = ["/requestban"]; // solo estos etiquetan a Admin y Owner

async function registrar(i, titulo, campos, sancionado) {
  try {
    const embeds = [celeste().setTitle(titulo).addFields(
      ...campos.map(([name, value]) => ({ name, value: String(value).slice(0, 1024) })),
      { name: "Staff", value: \`<@\${i.user.id}> (\${i.user.username})\` },
      { name: "Usado en", value: \`<#\${i.channelId}>\` }
    ).setTimestamp()];
    if (sancionado) embeds.push(await embedMensajes(i.guild.id, sancionado));

    const canal = TITULOS_SANCION.includes(titulo) ? CANAL_LOG_MOD : CANAL_LOG_GENERAL;
    const conPing = TITULOS_CON_PING.includes(titulo);
    await enviar(canal, {
      content: conPing ? ALTOS.map((id) => \`<@&\${id}>\`).join(" ") : undefined,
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

`;

fs.writeFileSync(`${archivo}.bak`, codigo); // copia de seguridad
fs.writeFileSync(archivo, codigo.slice(0, inicio) + nuevo + codigo.slice(fin));
console.log("Listo: index.js actualizado (el anterior quedó en index.js.bak)");
