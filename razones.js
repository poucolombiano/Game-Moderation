// razones.js: motivos predefinidos y el mensaje largo que recibe el usuario
// clave|nombre corto|qué pasó|por qué importa|qué se pide
const DATOS = `
insultos|Insultos repetitivos|Hemos estado recibiendo muchos insultos repetitivos de tu parte.|Cuando los insultos se repiten, el chat se vuelve incómodo y otras personas dejan de querer participar.|Mantén la calma y, si algo te molesta, aléjate un momento o abre un ticket.
insulto_directo|Insulto directo a un miembro|Hemos visto que insultaste directamente a otra persona.|Un insulto dirigido a alguien puede herir, aunque en el momento parezca poca cosa.|No ataques a nadie; puedes expresar tu desacuerdo sin ofender.
groserias|Groserías|Hemos visto groserías en tus mensajes.|Nuestro servidor es PG y queremos que cualquiera pueda leer el chat tranquilo.|Cuida tus palabras, incluso cuando estés bromeando o enojado.
evadir_filtro|Evadir el filtro de palabras|Hemos visto que intentaste saltarte el filtro escribiendo palabras prohibidas de otra forma.|El filtro protege el ambiente del servidor y esquivarlo es romper la regla a propósito.|No uses símbolos, espacios ni letras cambiadas para escribir lo que no está permitido.
toxico|Comportamiento tóxico|Hemos notado un comportamiento tóxico de tu parte en varias conversaciones.|La actitud negativa constante se contagia y arruina el momento a los demás.|Intenta aportar buena energía o toma un descanso antes de responder.
burlas|Burlas o humillaciones|Hemos visto que te burlaste de otra persona o la dejaste en ridículo.|Lo que para uno es un chiste, para otro puede ser una humillación.|Si la otra persona no se está riendo contigo, detente.
provocacion|Provocar a otros|Hemos visto que provocas a otras personas para que reaccionen.|Buscar la reacción de alguien termina en peleas que afectan a todo el chat.|No insistas en molestar y deja ir las discusiones.
pelea|Peleas en el chat|Hemos visto que participaste en una pelea dentro del servidor.|Las peleas llenan el chat de tensión y obligan a otros a tomar partido.|Resuelve las diferencias con calma o pide ayuda al equipo, aunque no hayas empezado tú.
conflicto|Incitar conflictos u odio|Hemos notado mensajes tuyos que empujan a otros a pelear o a ponerse en contra de alguien.|Echar leña al fuego hace que un problema pequeño se vuelva grande.|No animes discusiones ni reúnas gente contra nadie.
drama|Traer drama externo|Hemos visto que trajiste a nuestro servidor una discusión de otro lugar.|Ese drama no es de la comunidad y termina involucrando a personas que no tienen nada que ver.|Resuelve esos asuntos por fuera.
acoso|Acoso o intimidación|Hemos visto que estás incomodando o intimidando a otra persona de forma insistente.|Nadie debe sentir miedo ni presión por estar en el servidor.|Detente por completo y no sigas buscando a esa persona.
insistencia_md|Molestar por mensajes o menciones|Nos han reportado que insistes en escribir o mencionar a alguien que no quiere hablar contigo.|Respetar un no, o un silencio, es parte de cuidarnos entre todos.|No sigas contactando a esa persona.
exclusion|Excluir o apartar a miembros|Hemos visto que intentas dejar por fuera a alguien o hacer que otros lo ignoren.|Queremos que todos, también los nuevos, se sientan bienvenidos.|Deja que cada quien participe y no organices a otros contra nadie.
suplantacion|Suplantar a otra persona|Hemos visto que te hiciste pasar por otro miembro.|Suplantar confunde y puede dañar la reputación de alguien.|Usa tu propia identidad en nombre, foto y mensajes.
suplantar_staff|Fingir ser staff o moderar sin serlo|Hemos visto que te presentaste como parte del equipo o actuaste como moderador sin serlo.|Eso confunde a los usuarios y entorpece el trabajo del staff.|Si ves un problema, repórtalo y deja que el equipo lo atienda.
irrespeto|Falta de respeto a miembros|Hemos visto faltas de respeto de tu parte hacia otros miembros.|El respeto es la base para que podamos convivir.|Trata a los demás como quieres que te traten.
comunidad|Falta de respeto a la comunidad|Hemos visto comentarios tuyos que menosprecian al servidor o a su comunidad.|Muchas personas ponen cariño en este lugar.|Si algo no te gusta, proponlo con respeto en un ticket.
irrespeto_staff|Falta de respeto al staff|Hemos visto una falta de respeto seria hacia el equipo o el dueño del servidor.|El staff está para ayudar y también merece buen trato.|Puedes no estar de acuerdo, pero dilo con respeto o abre un ticket.
discutir_sancion|Discutir sanciones en el chat|Hemos visto que estás discutiendo una moderación en los canales públicos.|Esas conversaciones generan tensión y no son el medio para revisar un caso.|Lleva tu reclamo a un ticket.
indicaciones|Ignorar a los moderadores|El equipo te pidió parar y la situación continuó.|Las indicaciones sirven para frenar un problema antes de que crezca.|Cuando un moderador lo pida, detente y luego pregunta por ticket si tienes dudas.
reportes_falsos|Reportes o tickets falsos|Hemos recibido de tu parte reportes o tickets falsos o en broma.|Quitan tiempo a casos reales y pueden perjudicar a inocentes.|Reporta solo cosas que de verdad hayan pasado.
tickets_abuso|Mal uso de un ticket|Hemos visto un mal uso de un ticket, como insistir sin motivo, insultar o escribir cosas sin relación.|Los tickets son para resolver problemas y otras personas también esperan atención.|Explica tu caso con claridad y respeto.
tickets|No responder un ticket|No hemos recibido tu respuesta en un ticket pendiente.|Sin tu respuesta no podemos avanzar con el caso.|Responde cuando puedas o avísanos si ya se resolvió.
menciones|Menciones innecesarias al staff|Hemos recibido muchas menciones innecesarias de tu parte al equipo.|Demasiados avisos hacen más difícil notar las urgencias.|Menciona una sola vez y solo cuando sea necesario.
menciones_masivas|Menciones masivas|Hemos visto que mencionaste repetidamente a muchas personas o roles.|Eso llena de notificaciones a gente que no lo pidió.|Menciona solo a quien de verdad necesites.
ghost_ping|Menciones borradas (ghost ping)|Hemos visto que mencionas personas y luego borras el mensaje.|Deja a otros confundidos buscando quién los llamó.|No uses menciones como broma.
spam|Spam o flood|Hemos recibido demasiados mensajes seguidos de tu parte.|El flood tapa las conversaciones de los demás.|Ve con calma y junta tus ideas en menos mensajes.
repetir|Repetir el mismo mensaje|Hemos visto el mismo mensaje enviado varias veces.|Repetir no hace que te respondan antes y ensucia el canal.|Envíalo una vez y espera.
spam_visual|Exceso de emojis, mayúsculas o formato|Hemos visto mensajes con demasiados emojis, mayúsculas, stickers o formato.|Cuesta leer el chat y puede sentirse como gritos.|Escribe de forma sencilla.
reacciones|Mal uso de reacciones|Hemos visto reacciones usadas para burlarte, molestar o formar mensajes indebidos.|Las reacciones también comunican y pueden ofender.|Úsalas de buena manera.
voz|Molestar en canal de voz|Nos han reportado gritos, ruidos, sonidos repetidos o interrupciones tuyas en voz.|Impiden que los demás conversen y disfruten.|Cuida tu micrófono y el panel de sonidos.
canal|Uso incorrecto de canales|Hemos visto contenido tuyo en un canal que no corresponde.|Cada canal tiene su tema para mantener el orden.|Revisa la descripción del canal antes de escribir.
comandos|Abuso de comandos o del bot|Hemos visto un uso excesivo o indebido de comandos o del bot.|Puede saturar canales o usar al bot para molestar.|Usa los comandos con moderación y para su propósito.
farmeo|Farmear XP|Hemos visto mensajes enviados solo para subir de nivel.|Los niveles premian participar de verdad y esto es injusto para los demás.|Conversa con normalidad, sin mensajes de relleno.
idioma|No usar español|Hemos visto que sigues escribiendo en otro idioma.|No todos lo entienden y el equipo no puede cuidar bien el chat.|Usa español en el servidor.
temas|Temas serios o controversiales|Hemos visto que continúas hablando de temas serios o controversiales.|Temas como política o religión suelen terminar en conflicto y este no es el lugar.|Cambia de tema cuando se te indique.
chistes_sensibles|Chistes sobre temas sensibles|Hemos visto chistes tuyos sobre muertes, tragedias u otros temas sensibles.|Alguien del chat puede haber vivido algo parecido.|Busca otro tipo de humor.
desinformacion|Noticias falsas o desinformación|Hemos visto que compartiste información falsa o alarmante.|Puede causar miedo o confusión.|Verifica antes de compartir y no inventes avisos.
difamacion|Difamación o acusaciones sin pruebas|Hemos visto acusaciones serias de tu parte contra otra persona.|Acusar en público puede dañar a alguien que quizá no hizo nada.|Si algo pasó, repórtalo en un ticket.
amenaza_leve|Comentarios amenazantes|Hemos visto un comentario tuyo que suena a amenaza.|Aunque sea en broma, la otra persona puede sentirse en peligro.|No uses amenazas de ningún tipo.
doxx_amenaza|Amenaza de exponer datos|Hemos visto que amenazaste con exponer datos de otra persona.|La privacidad de todos es algo muy serio.|No vuelvas a hacerlo, ni en broma.
info_personal|Compartir o pedir datos personales|Hemos visto que compartiste o pediste información personal.|En internet esos datos pueden usarse para hacer daño.|No publiques ni pidas nombres completos, direcciones, teléfonos, correos ni fotos privadas.
conversaciones_privadas|Publicar capturas o chats privados|Hemos visto que publicaste capturas o conversaciones privadas de otra persona.|Se comparte algo sin permiso y suele causar conflictos.|Si es evidencia de un problema, envíala solo por ticket.
inapropiado|Comentarios inapropiados|Hemos visto comentarios inapropiados de tu parte.|El chat debe ser apto para todas las personas presentes.|Piensa si lo dirías delante de cualquiera antes de enviarlo.
doble_sentido|Doble sentido o insinuaciones|Hemos visto mensajes tuyos con doble sentido o insinuaciones.|Aunque no haya una palabra prohibida, el mensaje no es apto para el servidor.|Evita ese tipo de bromas.
nsfw|Contenido NSFW o subido de tono|Hemos visto contenido subido de tono de tu parte, ya sea texto, emojis, stickers o GIF.|No tiene lugar en un servidor PG y puede incomodar mucho.|No envíes nada de este tipo.
coqueteo|Coqueteo o búsqueda de pareja|Hemos visto coqueteos insistentes o que estás buscando pareja en el servidor.|Puede incomodar y este no es un espacio para eso.|Mantén un trato amistoso.
perturbador|Contenido perturbador o desagradable|Hemos visto que enviaste contenido desagradable, violento o que puede asustar.|No todos quieren ni pueden ver ese tipo de cosas.|Comparte solo contenido apto para todos.
destellos|Contenido molesto o con destellos|Hemos visto imágenes o videos con destellos fuertes o ruidos muy altos.|Pueden causar malestar físico a algunas personas.|No compartas ese tipo de archivos.
perfil|Perfil o apodo no adecuado|Hemos visto algo en tu nombre, foto, estado o biografía que no cumple las reglas.|Tu perfil lo ve toda la comunidad.|Cámbialo lo antes posible.
publicidad|Publicidad o autopromoción|Hemos visto publicidad o autopromoción de tu parte.|Promocionar sin permiso llena el chat y puede llevar a sitios inseguros.|No compartas redes, servidores ni enlaces propios sin autorización.
enlaces|Enlaces sospechosos|Hemos visto que compartiste un enlace sospechoso o no permitido.|Puede robar cuentas o datos.|No envíes enlaces que no sean seguros y conocidos.
ventas|Ventas o intercambios|Hemos visto que intentas vender o intercambiar cosas en el servidor.|Estos tratos suelen terminar en estafas.|No hagas negocios dentro de la comunidad.
mendigar|Mendigar|Hemos visto que pides objetos, dinero, Nitro, beneficios o trato especial.|Incomoda a los demás y presiona a quienes quieren ayudar.|Deja de pedirlos y participa en los eventos si quieres premios.
spoilers|Spoilers sin aviso|Hemos visto spoilers sin aviso en tus mensajes.|Le arruinas la sorpresa a otras personas.|Usa la opción de spoiler y avisa de qué trata.
trampas|Trampas en eventos|Hemos visto trampas o abuso durante un evento o sorteo.|Los eventos deben ser justos para todos.|Participa respetando las condiciones.
hacks|Hablar de hacks o exploits|Hemos visto que compartes o promueves trampas, hacks o fallos para aprovecharse.|Perjudica el juego y puede poner cuentas en riesgo.|No los compartas; si encuentras un fallo, repórtalo en un ticket.
otro|Otro|||`;

const RAZONES = Object.fromEntries(DATOS.trim().split("\n").map((l) => {
  const [clave, nombre, que, porque, pide] = l.split("|");
  return [clave, { nombre, que, porque, pide }];
}));

const limpiar = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

// Sugerencias mientras el moderador escribe (Discord muestra máximo 25)
const sugerir = (escrito) => {
  const b = limpiar(escrito);
  return Object.entries(RAZONES)
    .filter(([, r]) => limpiar(`${r.nombre} ${r.que}`).includes(b))
    .slice(0, 25)
    .map(([value, r]) => ({ name: r.nombre, value }));
};

const existe = (clave) => Object.hasOwn(RAZONES, clave);

// Lo que se ve en el chat público, el historial y los registros
const corta = (clave, detalle) =>
  clave === "otro" ? detalle : `${RAZONES[clave].nombre}.${detalle ? ` ${detalle}` : ""}`;

const PUNTOS = {
  warn: "¡Hemos añadido un puntito a tu cuenta!",
  mute: "¡Hemos añadido 2 puntitos a tu cuenta y estarás en silencio un rato!",
  verbalwarn: "Esta vez no sumamos puntos, es solo un aviso.",
};

// Lo que llega por DM
function larga(clave, tipo, detalle, link) {
  const r = RAZONES[clave];
  const cuerpo = clave === "otro"
    ? `¡Hey! 👋 Tenemos un aviso para ti: ${detalle} 😞`
    : [`¡Hey! 👋 ${r.que} 😞`, detalle && `**Detalle de lo ocurrido:** ${detalle}`,
      `**¿Por qué importa?** ${r.porque}`, `**Qué te pedimos:** ${r.pide}`].filter(Boolean).join("\n\n");
  return `${cuerpo}\n\nEste servidor es para que podamos ser nosotros mismos, pero sin sobrepasar el límite del respeto. ` +
    `${PUNTOS[tipo]} El objetivo no es sancionarte, es hacer que nuestro servidor funcione. 💛\n\n` +
    `Si crees que cometí un error, repórtame en ${link}`;
}

module.exports = { sugerir, existe, corta, larga };
