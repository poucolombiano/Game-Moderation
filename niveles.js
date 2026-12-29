// ── Sistema de niveles ──
const NIVEL_MAX = 100;
const XP_MIN = 15; // XP por mensaje (al azar entre estos dos)
const XP_MAX = 25;
const ESPERA = 60 * 1000; // solo un mensaje por minuto da XP
const CANALES_SIN_XP = []; // IDs de canales donde no se gana XP (spam, comandos, etc.)

// XP total para llegar a un nivel: el 1 cuesta 100 y cada nivel siguiente cuesta 20 más
const xpPara = (n) => 10 * n * n + 90 * n;
const nivelDe = (xp) => Math.min(NIVEL_MAX, Math.floor((Math.sqrt(8100 + 40 * xp) - 90) / 20));

module.exports = ({ datos, leerDato, guardarDato, mutes, enCola, celeste, NIVELES }) => {
  const ultimos = new Map(); // userId -> { ts, texto }
  const hitos = Object.keys(NIVELES).map(Number).sort((a, b) => a - b);
  // Nivel que representaba cada rol antes de bajar los requisitos (para no bajar a nadie)
  const ANTES = { 1: 1, 3: 5, 7: 10, 10: 15, 13: 20, 16: 25, 20: 30, 25: 40, 30: 45, 35: 50, 45: 60, 55: 70, 65: 80, 80: 90, 100: 100 };
  const guardar = (userId, xp) => guardarDato("niveles", userId, { xp });

  const eventoActivo = () => leerDato("eventos", "xp", false);

  // Si aún no tiene XP guardado pero ya tiene un rol de nivel, se respeta ese nivel
  function leerXp(userId, miembro) {
    const dato = leerDato("niveles", userId, null);
    if (dato) return dato.xp;
    const previo = hitos.filter((n) => miembro?.roles.cache.has(NIVELES[n])).pop() || 0;
    return xpPara(ANTES[previo] || 0);
  }

  // Entrega los roles que falten (y con quitar = true, retira los que sobren)
  async function ponerRoles(miembro, nivel, quitar = false) {
    const editable = (id) => miembro.guild.roles.cache.get(id)?.editable;
    const faltan = hitos.filter((n) => n <= nivel).map((n) => NIVELES[n])
      .filter((id) => !miembro.roles.cache.has(id) && editable(id));
    const sobran = quitar
      ? hitos.filter((n) => n > nivel).map((n) => NIVELES[n]).filter((id) => miembro.roles.cache.has(id) && editable(id))
      : [];
    if (sobran.length) await miembro.roles.remove(sobran, "Ajuste de nivel");
    if (faltan.length) await miembro.roles.add(faltan, `Nivel ${nivel}`);
  }

  const barra = (parte, total) => {
    const llenos = Math.floor((parte / total) * 12);
    return "🟦".repeat(llenos) + "⬜".repeat(12 - llenos);
  };

  function progreso(xp) {
    const nivel = nivelDe(xp);
    if (nivel === NIVEL_MAX) return `${barra(1, 1)}\n🏆 ¡Nivel máximo!`;
    const llevas = xp - xpPara(nivel);
    const cuesta = xpPara(nivel + 1) - xpPara(nivel);
    return `${barra(llevas, cuesta)}\n${llevas}/${cuesta} XP para el nivel ${nivel + 1}`;
  }

  async function anunciar(m, nivel) {
    const rol = NIVELES[nivel];
    const siguiente = hitos.find((n) => n > nivel);
    const lineas = [`<@${m.author.id}> ha llegado al **nivel ${nivel}**.`];
    if (rol) lineas.push(`🎁 Nuevo rol desbloqueado: <@&${rol}>`);
    if (nivel === NIVEL_MAX) lineas.push("👑 ¡Has alcanzado el nivel máximo!");
    else if (siguiente) lineas.push(`-# Próximo rol en el nivel ${siguiente}`);
    await m.channel.send({
      content: `<@${m.author.id}>`,
      embeds: [celeste()
        .setTitle(rol ? "🌟 ¡Nueva recompensa!" : "🎉 ¡Subiste de nivel!")
        .setDescription(lineas.join("\n"))
        .setThumbnail(m.author.displayAvatarURL())],
      allowedMentions: { users: [m.author.id] },
    });
  }

  // Se llama con cada mensaje del servidor
  async function ganarXp(m) {
    if (!m.guildId || m.author.bot || m.system || CANALES_SIN_XP.includes(m.channelId)) return;
    const userId = m.author.id;
    const texto = m.content.trim().toLowerCase();
    if (texto.length < 3 && !m.attachments.size) return;
    const anterior = ultimos.get(userId);
    if (anterior && (Date.now() - anterior.ts < ESPERA || (texto && texto === anterior.texto))) return;
    ultimos.set(userId, { ts: Date.now(), texto });

    await enCola(userId, async () => {
      if (mutes[userId]) return; // muteado: ni XP ni roles
      const miembro = await m.guild.members.fetch({ user: userId, force: true });
      const antes = leerXp(userId, miembro);
      const ganado = (XP_MIN + Math.floor(Math.random() * (XP_MAX - XP_MIN + 1))) * (eventoActivo() ? 2 : 1);
      const xp = Math.min(xpPara(NIVEL_MAX), antes + ganado);
      guardar(userId, xp);
      const nivel = nivelDe(xp);
      await ponerRoles(miembro, nivel).catch((e) => console.error("[Niveles]", e.message));
      if (nivel > nivelDe(antes)) await anunciar(m, nivel);
    });
  }

  const posiciones = () => Object.entries(datos.niveles || {}).sort((a, b) => b[1].xp - a[1].xp);

  // ── /level ──
  async function level(i) {
    const usuario = i.options.getUser("user") || i.user;
    if (usuario.bot) return i.editReply("Los bots no tienen nivel.");
    const miembro = await i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null);
    const xp = leerXp(usuario.id, miembro);
    const puesto = posiciones().findIndex(([id]) => id === usuario.id) + 1;
    await i.editReply({
      embeds: [celeste()
        .setTitle(`📊 ${usuario.username}`)
        .setThumbnail(usuario.displayAvatarURL())
        .setDescription(`**Nivel ${nivelDe(xp)}**${puesto ? ` · Puesto #${puesto}` : ""}\n\n${progreso(xp)}`)
        .setFooter({ text: `${xp} XP en total` })],
    });
  }

  // ── /setlevel ──
  async function setlevel(i) {
    const usuario = i.options.getUser("user", true);
    const nivel = i.options.getInteger("value", true);
    if (usuario.bot) return i.editReply("Los bots no tienen nivel.");
    await enCola(usuario.id, async () => {
      if (mutes[usuario.id]) return i.editReply("Está muteado: cambia su nivel cuando termine.");
      const miembro = await i.guild.members.fetch({ user: usuario.id, force: true }).catch(() => null);
      if (!miembro) return i.editReply("Ese usuario no está en el servidor.");
      guardar(usuario.id, xpPara(nivel));
      await ponerRoles(miembro, nivel, true);
      await i.editReply({ content: `<@${usuario.id}> ahora es nivel ${nivel}.`, allowedMentions: { parse: [] } });
    });
  }

  // ── /xpevent /xpend ──
  async function evento(i, activar) {
    if (eventoActivo() === activar)
      return i.editReply(activar ? "Ya hay un evento de XP x2 activo." : "No hay ningún evento de XP activo.");
    guardarDato("eventos", "xp", activar);
    await i.editReply({
      embeds: [celeste()
        .setTitle(activar ? "⚡ ¡Evento de XP x2!" : "🏁 Evento de XP terminado")
        .setDescription(activar
          ? "A partir de ahora todos ganan **el doble de XP**. ¡A chatear!"
          : "La XP vuelve a la normalidad. ¡Gracias por participar!")],
    });
  }

  return { ganarXp, level, setlevel, evento };
};
module.exports.xpPara = xpPara;
module.exports.nivelDe = nivelDe;
