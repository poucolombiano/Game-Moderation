// razones.js: motivos predefinidos y el mensaje largo que recibe el usuario
// clave|nombre corto|qué pasó|por qué importa|qué se pide   (una razón por línea, sin usar "|" dentro del texto)
const DATOS = `
insultos|Insultos repetitivos|Hemos estado recibiendo muchos insultos repetitivos de tu parte en el chat, y no se trata de un solo mensaje aislado.|Sabemos que a veces uno se enoja o se deja llevar, pero cuando los insultos se repiten el ambiente se vuelve pesado, otras personas se sienten incómodas y muchas prefieren irse antes que participar.|Por favor, mantén la calma. Si algo te molesta, respira, aléjate un momento de la conversación o abre un ticket para que te ayudemos a resolverlo sin necesidad de insultar.
insulto_directo|Insulto directo a un miembro|Hemos visto que insultaste directamente a otra persona de nuestra comunidad.|Un insulto con nombre y apellido puede herir mucho, aunque en el momento parezca poca cosa o lo hayas escrito con rabia. Detrás de cada usuario hay alguien que lee y siente lo que se le dice.|Puedes no estar de acuerdo con alguien y expresarlo sin atacarle. Si la otra persona te provocó, no respondas igual: repórtalo y deja que el equipo se encargue.
groserias|Groserías|Hemos visto varias groserías en tus mensajes recientes.|Nuestro servidor es un entorno PG: aquí conviven personas de distintas edades y queremos que cualquiera pueda leer el chat con tranquilidad, sin encontrarse palabras fuertes.|Cuida tu vocabulario incluso cuando estés bromeando, emocionado o enojado. Casi siempre hay una forma más bonita de decir lo mismo.
evadir_filtro|Evadir el filtro de palabras|Hemos visto que intentaste saltarte nuestro filtro escribiendo palabras prohibidas con símbolos, espacios o letras cambiadas.|El filtro existe para proteger el ambiente del servidor. Esquivarlo significa que la palabra se escribió sabiendo que no estaba permitida, y eso afecta la confianza.|Si el filtro borra algo, no busques otra forma de escribirlo. Si crees que bloqueó una palabra inocente, cuéntanos por ticket y lo revisamos.
toxico|Comportamiento tóxico|Hemos notado un comportamiento tóxico de tu parte en varias conversaciones: comentarios negativos, ataques o actitudes que tensan el ambiente.|La mala actitud constante se contagia. Lo que empieza como una queja puede terminar apagando conversaciones bonitas y haciendo que otros no quieran hablar.|Intenta aportar buena energía. Si tienes un mal día, está bien, pero tómate un descanso antes de responder y no descargues tu molestia con los demás.
burlas|Burlas o humillaciones|Hemos visto que te burlaste de otra persona o la dejaste en ridículo frente a los demás.|Lo que para uno es un chiste, para otro puede ser una humillación que se recuerda por mucho tiempo, sobre todo cuando otros se ríen.|Si la otra persona no se está riendo contigo, detente. Una disculpa sincera siempre es bienvenida.
provocacion|Provocar a otros|Hemos visto que has estado provocando a otras personas para que reaccionen.|Picar a alguien buscando que se enoje casi siempre termina en peleas que arrastran a todo el chat y pueden meter en problemas a quien solo respondió.|No insistas en molestar ni lances indirectas. Si una discusión ya terminó, déjala ir.
pelea|Peleas en el chat|Hemos visto que participaste en una pelea dentro del servidor.|Las peleas llenan el chat de tensión, incomodan a quienes solo querían pasar un buen rato y empujan a otros a tomar partido.|Resuelve las diferencias con calma o pide ayuda al equipo, aunque no hayas empezado tú. Contestar también alarga el problema.
conflicto|Incitar conflictos u odio|Hemos notado mensajes tuyos que animan a otros a pelear o a ponerse en contra de una persona o grupo.|Echar leña al fuego hace que un problema pequeño se vuelva enorme, y alguien puede terminar recibiendo ataques de muchas personas a la vez.|No animes discusiones, no difundas rumores ni reúnas gente contra nadie. Si hay un problema real, va por ticket.
drama|Traer drama externo|Hemos visto que trajiste a nuestro servidor una discusión que ocurrió en otro lugar.|Ese drama no nació en nuestra comunidad y termina involucrando a personas que no tienen nada que ver, además de dividir el chat.|Resuelve esos asuntos por fuera. Aquí queremos que cada quien pueda llegar a disfrutar sin cargar con problemas ajenos.
acoso|Acoso o intimidación|Hemos visto que has estado incomodando o intimidando a otra persona de forma insistente.|Nadie debe sentir miedo, presión o ansiedad por estar en el servidor. Esto es algo que nos tomamos muy en serio.|Detente por completo: no le escribas, no la menciones y no la sigas por otros canales.
insistencia_md|Molestar por mensajes o menciones|Nos han reportado que insistes en escribir o mencionar a alguien que no quiere hablar contigo.|Respetar un no, o incluso un silencio, es parte de cuidarnos entre todos. Insistir puede hacer que la otra persona se sienta agobiada.|No vuelvas a contactarla por ningún medio. Dale su espacio.
exclusion|Excluir o apartar a miembros|Hemos visto que intentas dejar por fuera a alguien o hacer que otros lo ignoren.|Queremos que todas las personas, también las nuevas, se sientan bienvenidas. Que te aparten a propósito duele mucho.|Deja que cada quien participe y no organices a otros contra nadie. Si no te llevas bien con alguien, basta con no interactuar, con respeto.
suplantacion|Suplantar a otra persona|Hemos visto que te hiciste pasar por otro miembro del servidor.|Suplantar confunde a los demás y puede dañar la reputación de alguien que no dijo ni hizo nada de eso.|Usa tu propia identidad en nombre, foto y mensajes, y cambia cuanto antes lo que imite a otra persona.
suplantar_staff|Fingir ser staff o moderar sin serlo|Hemos visto que te presentaste como parte del equipo o actuaste como moderador sin serlo.|Aunque la intención sea ayudar, eso confunde a los usuarios, puede prestarse para engaños y entorpece el trabajo del staff.|Si ves un problema, repórtalo y deja que el equipo lo atienda. No des órdenes ni amenaces con sanciones.
irrespeto|Falta de respeto a miembros|Hemos visto faltas de respeto de tu parte hacia otros miembros.|El respeto es la base para convivir: sin él, las personas dejan de sentirse seguras para opinar y compartir.|Trata a los demás como te gustaría que te trataran a ti, incluso cuando piensen distinto.
comunidad|Falta de respeto a la comunidad|Hemos visto comentarios tuyos que menosprecian al servidor o a las personas que lo forman.|Muchas personas ponen tiempo y cariño en este lugar, y esos comentarios desaniman a quienes participan.|Si algo no te gusta, queremos escucharte: proponlo con respeto en un ticket o en sugerencias.
irrespeto_staff|Falta de respeto al staff|Hemos visto una falta de respeto seria hacia el equipo o el dueño del servidor.|El staff está para ayudar, también se equivoca a veces y merece el mismo buen trato que cualquier persona.|Puedes no estar de acuerdo con una decisión, pero dilo con calma y respeto, idealmente en un ticket.
discutir_sancion|Discutir sanciones en el chat|Hemos visto que estás discutiendo una moderación en los canales públicos.|Esas conversaciones generan tensión, exponen casos privados y no son el medio para que podamos revisar lo ocurrido como se debe.|Lleva tu reclamo a un ticket. Allí podremos escucharte con calma y en privado.
indicaciones|Ignorar a los moderadores|El equipo te pidió parar o cambiar de actitud y la situación continuó.|Las indicaciones sirven para frenar un problema antes de que crezca y evitar una sanción más fuerte.|Cuando un moderador lo pida, detente. Después puedes preguntar por ticket si tienes dudas o no te pareció justo.
reportes_falsos|Reportes o tickets falsos|Hemos recibido de tu parte reportes o tickets falsos, inventados o hechos en broma.|Quitan tiempo a casos reales que necesitan atención urgente y pueden perjudicar a personas inocentes.|Reporta solo cosas que de verdad hayan pasado y, cuando puedas, acompáñalas con pruebas.
tickets_abuso|Mal uso de un ticket|Hemos visto un mal uso de un ticket, como insistir sin motivo, insultar o escribir cosas sin relación con el caso.|Los tickets son para resolver problemas, y mientras atendemos uno mal usado hay otras personas esperando ayuda.|Explica tu caso con claridad y respeto, y ten un poco de paciencia: te responderemos.
tickets|No responder un ticket|No hemos recibido tu respuesta en un ticket que sigue pendiente.|Sin tu información no podemos avanzar ni cerrar el caso como corresponde.|Responde cuando puedas o avísanos si el problema ya se resolvió, para cerrarlo.
menciones|Menciones innecesarias al staff|Hemos recibido muchas menciones innecesarias de tu parte hacia el equipo.|Cuando llegan demasiados avisos se vuelve más difícil notar las urgencias de verdad.|Menciona una sola vez y solo cuando sea necesario. Para consultas que no urgen, usa un ticket.
menciones_masivas|Menciones masivas|Hemos visto que mencionaste repetidamente a muchas personas o roles.|Eso llena de notificaciones a gente que no lo pidió, interrumpe lo que estaban haciendo y puede llevarles a silenciar el servidor.|Menciona solo a quien de verdad necesites y por un motivo claro.
ghost_ping|Menciones borradas (ghost ping)|Hemos visto que mencionas a personas y luego borras el mensaje.|Deja a los demás confundidos buscando quién los llamó y para qué, y resulta molesto cuando se repite.|No uses las menciones como broma. Si mencionaste a alguien por error, basta con aclararlo.
spam|Spam o flood|Hemos recibido demasiados mensajes seguidos de tu parte en muy poco tiempo.|El flood tapa las conversaciones de los demás, hace difícil leer el chat y puede impedir que alguien reciba respuesta a una duda.|Ve con calma y junta tus ideas en menos mensajes. El chat no se va a ir a ninguna parte.
repetir|Repetir el mismo mensaje|Hemos visto el mismo mensaje enviado varias veces.|Repetir no hace que te respondan antes y ensucia el canal para todos.|Envíalo una sola vez y espera un ratito. Si es urgente y nadie contesta, abre un ticket.
spam_visual|Exceso de emojis, mayúsculas o formato|Hemos visto mensajes tuyos con demasiados emojis, mayúsculas, stickers o formato recargado.|Cuesta leer el chat, puede sentirse como si estuvieras gritando y en algunos celulares ocupa toda la pantalla.|Escribe de forma sencilla y usa emojis y stickers con moderación.
reacciones|Mal uso de reacciones|Hemos visto reacciones usadas para burlarte, molestar o formar palabras y mensajes indebidos.|Las reacciones también comunican: pueden ofender o hacer sentir mal a quien escribió el mensaje.|Úsalas de buena manera y quita las que puedan resultar ofensivas.
voz|Molestar en canal de voz|Nos han reportado gritos, ruidos, sonidos repetidos o interrupciones tuyas en un canal de voz.|Impiden que los demás conversen y disfruten, y los sonidos fuertes pueden lastimar a quien usa audífonos.|Cuida el volumen de tu micrófono, usa el panel de sonidos con medida y deja hablar a los demás.
canal|Uso incorrecto de canales|Hemos visto contenido tuyo en un canal que no corresponde.|Cada canal tiene su tema para que todos encuentren fácilmente lo que buscan y las conversaciones no se mezclen.|Revisa la descripción del canal antes de escribir. Si no sabes dónde va algo, pregunta.
comandos|Abuso de comandos o del bot|Hemos visto un uso excesivo o indebido de los comandos o del bot.|Puede saturar canales, interrumpir conversaciones o usar al bot como forma de molestar a otros.|Usa los comandos con moderación, en su canal y para lo que fueron pensados.
farmeo|Farmear XP|Hemos visto mensajes enviados solo para subir de nivel, sin intención de conversar.|Los niveles premian la participación de verdad, así que farmear es injusto con quienes sí conversan y además llena el chat de relleno.|Participa con naturalidad. Los niveles irán llegando mientras disfrutas.
idioma|No usar español|Hemos visto que sigues escribiendo en otro idioma dentro del servidor.|No todas las personas lo entienden, pueden sentirse fuera de la conversación y al equipo se le dificulta cuidar bien el chat.|Usa español en el servidor. Un traductor puede ayudarte si lo necesitas.
temas|Temas serios o controversiales|Hemos visto que continúas hablando de temas serios o controversiales.|Temas como política o religión suelen terminar en conflictos, y este espacio es para compartir alrededor del Vecindario y pasarla bien.|Cambia de tema cuando se te indique y lleva esas conversaciones a otro lugar.
chistes_sensibles|Chistes sobre temas sensibles|Hemos visto chistes tuyos sobre muertes, tragedias, enfermedades u otros temas sensibles.|No sabemos lo que cada persona ha vivido: alguien del chat puede haber pasado por algo parecido y un chiste así le puede afectar mucho.|Busca otro tipo de humor. Hay muchas formas de hacer reír sin tocar heridas.
desinformacion|Noticias falsas o desinformación|Hemos visto que compartiste información falsa, sin confirmar o alarmante.|Puede causar miedo y confusión, y otras personas pueden creerla y seguir difundiéndola.|Verifica antes de compartir y no inventes avisos sobre el juego, el servidor o sus miembros.
difamacion|Difamación o acusaciones sin pruebas|Hemos visto acusaciones serias de tu parte contra otra persona sin pruebas que las respalden.|Acusar en público puede dañar la reputación de alguien que quizá no hizo nada, y ese daño cuesta mucho repararlo.|Si de verdad pasó algo, repórtalo en un ticket con las pruebas que tengas y deja que el equipo investigue.
amenaza_leve|Comentarios amenazantes|Hemos visto un comentario tuyo que suena a amenaza hacia otra persona.|Aunque lo hayas dicho en broma, quien lo recibe no puede saberlo y puede sentirse en verdadero peligro.|No uses amenazas de ningún tipo, ni jugando ni en medio de una discusión.
doxx_amenaza|Amenaza de exponer datos|Hemos visto que amenazaste con exponer datos personales de otra persona.|La privacidad es algo muy serio: una amenaza así puede causar muchísimo miedo y el daño real puede salir de internet.|No vuelvas a hacerlo, ni en broma, y elimina cualquier dato de otra persona que tengas publicado.
info_personal|Compartir o pedir datos personales|Hemos visto que compartiste o pediste información personal en el servidor.|En internet esos datos pueden usarse para engañar, acosar o hacer daño, y una vez publicados es difícil controlar quién los guarda.|No publiques ni pidas nombres completos, edades, direcciones, teléfonos, correos ni fotos privadas, tuyos o de otros.
conversaciones_privadas|Publicar capturas o chats privados|Hemos visto que publicaste capturas o conversaciones privadas de otra persona.|Compartir algo sin permiso rompe la confianza, puede sacar las cosas de contexto y suele provocar conflictos.|Si es evidencia de un problema, envíala solo por ticket y no la publiques en los canales.
inapropiado|Comentarios inapropiados|Hemos visto comentarios inapropiados de tu parte en el chat.|El servidor debe ser apto y cómodo para todas las personas presentes, incluidas las más jóvenes.|Antes de enviar algo, piensa si lo dirías delante de cualquiera. Si tienes dudas, mejor no lo envíes.
doble_sentido|Doble sentido o insinuaciones|Hemos visto mensajes tuyos con doble sentido o insinuaciones.|Aunque no contengan una palabra prohibida, el significado se entiende y no es apto para un servidor como el nuestro.|Evita ese tipo de bromas y no continúes las que hagan otras personas.
nsfw|Contenido NSFW o subido de tono|Hemos visto contenido subido de tono de tu parte, ya sea texto, emojis, stickers, imágenes o GIF.|No tiene lugar en un servidor PG, puede incomodar muchísimo y pone en riesgo a la comunidad frente a las normas de Discord.|No envíes nada de este tipo, en ningún canal ni por mensajes relacionados con el servidor.
coqueteo|Coqueteo o búsqueda de pareja|Hemos visto coqueteos insistentes o mensajes buscando pareja dentro del servidor.|Puede incomodar a otros miembros, presionarlos a responder, y este no es un espacio para eso.|Mantén un trato amistoso y respetuoso con todos.
perturbador|Contenido perturbador o desagradable|Hemos visto que enviaste contenido desagradable, violento o que puede asustar.|No todas las personas quieren ni pueden ver ese tipo de cosas, y aparece sin que puedan evitarlo.|Comparte solo contenido apto para todos.
destellos|Contenido molesto o con destellos|Hemos visto imágenes o videos tuyos con destellos fuertes o ruidos muy altos.|Los destellos pueden causar dolor de cabeza, mareo o incluso crisis en personas sensibles, y los ruidos fuertes pueden lastimar.|No compartas ese tipo de archivos, aunque sea como broma.
perfil|Perfil o apodo no adecuado|Hemos visto algo en tu nombre, foto, estado o biografía que no cumple las reglas.|Tu perfil lo ve toda la comunidad cada vez que participas, así que también cuenta como contenido del servidor.|Cámbialo lo antes posible. Si no sabes qué parte es el problema, pregúntanos por ticket.
publicidad|Publicidad o autopromoción|Hemos visto publicidad o autopromoción de tu parte sin permiso.|Promocionar sin autorización llena el chat de contenido que nadie pidió y puede llevar a sitios inseguros.|No compartas redes, servidores ni enlaces propios sin que el equipo lo autorice.
enlaces|Enlaces sospechosos|Hemos visto que compartiste un enlace sospechoso o no permitido.|Un enlace así puede robar cuentas, contraseñas o datos de quien haga clic confiando en ti.|Envía solo enlaces seguros y conocidos. Si tú entraste a ese enlace, cambia tu contraseña cuanto antes.
ventas|Ventas o intercambios|Hemos visto que intentas vender o intercambiar cosas dentro del servidor.|Estos tratos suelen terminar en estafas y no podemos garantizar ni recuperar nada.|No hagas negocios dentro de la comunidad, ni en público ni invitando a otros al privado.
mendigar|Mendigar|Hemos visto que pides objetos, dinero, Nitro, beneficios o trato especial.|Incomoda a los demás, presiona a quienes quieren ser amables y llena el chat de peticiones.|Deja de pedirlos. Si quieres premios, participa en nuestros eventos.
spoilers|Spoilers sin aviso|Hemos visto spoilers sin aviso en tus mensajes.|Le arruinas la sorpresa a personas que querían descubrirlo por su cuenta.|Usa la opción de spoiler de Discord y avisa de qué trata antes de compartirlo.
trampas|Trampas en eventos|Hemos visto trampas o abuso durante un evento o sorteo.|Los eventos se preparan con cariño y deben ser justos: hacer trampa le quita la oportunidad a quien participó honestamente.|Participa respetando las condiciones de cada evento.
hacks|Hablar de hacks o exploits|Hemos visto que compartes o promueves hacks, trampas o fallos para aprovecharse.|Perjudica la experiencia de juego y puede poner en riesgo las cuentas de quienes lo intenten.|No los compartas. Si encontraste un fallo, repórtalo en un ticket para que no se siga usando.
otro|Otro|||`;

const RAZONES = Object.fromEntries(DATOS.trim().split("\n").map((l) => {
  const [clave, nombre, que, porque, pide] = l.split("|");
  return [clave, { nombre, que, porque, pide }];
}));

const limpiar = (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

// Sugerencias mientras el moderador escribe (Discord muestra máximo 25)
const sugerir = (escrito) => {
  const b = limpiar(escrito);
  const encontradas = Object.entries(RAZONES)
    .filter(([clave, r]) => clave !== "otro" && limpiar(`${r.nombre} ${r.que}`).includes(b))
    .slice(0, 24);
  // "Otro" siempre aparece al final
  return [...encontradas, ["otro", RAZONES.otro]].map(([value, r]) => ({ name: r.nombre, value }));
};

const existe = (clave) => Object.hasOwn(RAZONES, clave);

// Lo que se ve en el chat público, el historial y los registros: todo en un solo párrafo
const corta = (clave, detalle) => {
  if (clave === "otro") return detalle;
  const r = RAZONES[clave];
  // Se añade el punto final al detalle si el moderador no lo puso
  const extra = detalle && `Detalle: ${detalle}${/[.!?…]$/.test(detalle) ? "" : "."}`;
  return [`${r.nombre}.`, extra, r.que, r.porque, r.pide].filter(Boolean).join(" ");
};

const PUNTOS = {
  warn: "Por esta vez hemos añadido **un puntito** a tu cuenta.",
  mute: "Hemos añadido **2 puntitos** a tu cuenta y estarás en silencio un ratito para que puedas tomarte un respiro.",
  verbalwarn: "Esta vez no sumamos puntos: es solo un aviso para que lo tengas presente.",
};

// Lo que llega por DM
function larga(clave, tipo, detalle, link) {
  const r = RAZONES[clave];
  const cuerpo = clave === "otro"
    ? `¡Hey! 👋 Tenemos un aviso para ti: ${detalle} 😞`
    : [`¡Hey! 👋 ${r.que} 😞`, detalle && `**Detalle de lo ocurrido:** ${detalle}`,
      `**¿Por qué importa?** ${r.porque}`, `**Qué te pedimos:** ${r.pide}`].filter(Boolean).join("\n\n");
  return `${cuerpo}\n\nEste servidor es para que podamos ser nosotros mismos, pero sin sobrepasar el límite del respeto. 💛\n\n` +
    `${PUNTOS[tipo]} El objetivo no es sancionarte, es hacer que nuestro servidor funcione. ¡Confiamos en que la próxima irá mejor!\n\n` +
    `Si crees que cometí un error, repórtame en ${link}`;
}

module.exports = { sugerir, existe, corta, larga };

