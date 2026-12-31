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
sarcasmo|Sarcasmo hiriente|Notamos comentarios sarcásticos que hicieron sentir mal a alguien.|Por escrito no se escucha el tono, y una ironía puede leerse como desprecio.|Te invitamos a decir las cosas de forma clara y amable.
indirectas|Indirectas ofensivas|Notamos indirectas dirigidas a otra persona.|Aunque no se diga el nombre, quien las recibe suele darse cuenta y sentirse atacado.|Si algo te incomoda, habla con respeto o cuéntanos por ticket.
apodos|Apodos molestos|Notamos que llamas a alguien con un apodo que puede no gustarle.|Cada quien merece decidir cómo quiere que le llamen.|Usa su nombre o el apodo que esa persona prefiera.
burla_fisica|Burlas sobre el físico|Notamos comentarios sobre el cuerpo o la apariencia de alguien.|Esas palabras pueden afectar mucho la forma en que una persona se ve a sí misma.|Evita opinar sobre el físico de los demás.
burla_voz|Burlas sobre la voz o forma de hablar|Notamos burlas sobre cómo suena o habla otra persona.|Puede hacer que alguien no quiera volver a participar en voz.|Escucha con respeto y deja que cada quien se exprese a su manera.
burla_edad|Burlas sobre la edad|Notamos comentarios que menosprecian a alguien por su edad.|Todas las personas merecen ser tomadas en cuenta.|Valora las ideas sin importar la edad de quien las dice.
burla_ortografia|Burlas sobre la ortografía|Notamos burlas por la forma de escribir de alguien.|No todos aprenden igual y eso puede dar mucha vergüenza.|Si no entendiste algo, pregunta con amabilidad.
burla_gustos|Burlas sobre gustos|Notamos burlas sobre los gustos de otra persona.|Compartir lo que nos gusta requiere confianza.|Puedes no compartir un gusto y aun así respetarlo.
burla_juego|Burlas por cómo juega alguien|Notamos burlas sobre la habilidad de otra persona en el juego.|Todos empezamos sin saber y el juego es para divertirse.|Ofrece un consejo amable o anima a la persona.
menosprecio_creacion|Menospreciar creaciones|Notamos críticas hirientes a una construcción, dibujo o creación.|Detrás hay tiempo, esfuerzo e ilusión.|Si vas a opinar, resalta algo bueno y sugiere con cariño.
presumir|Presumir humillando a otros|Notamos mensajes que presumen haciendo de menos a los demás.|Celebrar un logro está bien, pero no a costa de otros.|Comparte tus logros sin compararte.
discriminacion|Comentarios discriminatorios|Notamos comentarios que discriminan a una persona o grupo.|Aquí todas las personas merecen sentirse seguras y bienvenidas.|No repitas ese tipo de comentarios, ni siquiera como broma.
racismo|Comentarios racistas|Notamos un comentario relacionado con el color de piel o el origen étnico.|El racismo lastima profundamente y no tiene lugar aquí.|Trata a todas las personas con la misma dignidad.
xenofobia|Comentarios sobre nacionalidades|Notamos comentarios despectivos sobre un país o su gente.|Nuestra comunidad reúne personas de muchos lugares.|Evita generalizar o burlarte del origen de alguien.
machismo|Comentarios sexistas|Notamos comentarios que menosprecian por razón de género.|Nadie vale menos por ser quien es.|Evita estereotipos y trata a todos por igual.
burla_orientacion|Burlas sobre identidad u orientación|Notamos burlas sobre la identidad u orientación de alguien.|Es algo muy personal que merece respeto.|No hagas bromas ni suposiciones sobre ese tema.
burla_discapacidad|Burlas sobre discapacidad|Notamos comentarios que usan una discapacidad como burla o insulto.|Puede herir a muchas personas, aunque no vayan dirigidas a ellas.|Elige otras palabras y trata el tema con respeto.
burla_religion|Burlas sobre creencias|Notamos burlas sobre las creencias de otra persona.|Cada quien tiene derecho a creer o no creer sin ser atacado.|Respeta las creencias ajenas y evita ese debate.
clasismo|Burlas sobre dinero o recursos|Notamos comentarios que menosprecian por lo que alguien tiene o no tiene.|Nadie debería sentirse menos por sus recursos.|Evita comparar celulares, compras o posesiones.
simbolos_odio|Símbolos o referencias de odio|Notamos símbolos, nombres o referencias asociados al odio.|Recuerdan sufrimientos reales y hacen sentir inseguras a muchas personas.|Retíralos y no vuelvas a compartirlos.
desear_mal|Desear daño a alguien|Notamos un mensaje que le desea algo malo a otra persona.|Esas palabras pueden pesar mucho en quien las lee.|Si estás enojado, toma un descanso antes de escribir.
incitar_dano|Animar a alguien a hacerse daño|Notamos un mensaje que anima a otra persona a lastimarse.|Es muy delicado y puede afectar gravemente a quien lo recibe.|No vuelvas a escribir algo así bajo ninguna circunstancia.
bromas_autolesion|Bromas sobre autolesión|Notamos bromas o comentarios ligeros sobre hacerse daño.|Alguien podría estar pasando por un momento difícil.|Evita ese tema como broma y, si tú no estás bien, habla con alguien de confianza.
manipulacion|Manipulación emocional|Notamos mensajes que presionan a alguien usando sus sentimientos.|Las amistades sanas no se construyen con culpa ni presión.|Expresa lo que sientes sin exigir nada a cambio.
chantaje|Presión o chantaje|Notamos que se condicionó a alguien para que hiciera algo.|Puede generar miedo y hacer sentir que no hay salida.|Detén cualquier condición o presión hacia esa persona.
acecho|Seguir a alguien por canales|Notamos que sigues a una persona de canal en canal.|Puede hacer que se sienta vigilada e incómoda.|Dale su espacio y participa sin ir detrás de ella.
evadir_bloqueo|Contactar tras ser bloqueado|Nos reportaron intentos de contacto después de que alguien te bloqueó.|Un bloqueo es un límite claro que debemos respetar.|No uses otras cuentas, amigos ni canales para contactarle.
cuenta_alterna|Uso de cuentas alternas|Notamos el uso de una cuenta alterna de forma no permitida.|Puede confundir y afectar la confianza en el servidor.|Usa solo tu cuenta principal y consulta por ticket si tienes dudas.
evadir_sancion|Evadir una sanción|Notamos un intento de saltarse una sanción activa.|Las sanciones son una pausa para que todo vuelva a la calma.|Espera a que termine o apela por ticket.
apoyar_evasion|Ayudar a evadir una sanción|Notamos que transmites mensajes de alguien que está sancionado.|Aunque sea por ayudar, mantiene abierto el problema.|Sugiérele que abra un ticket.
romper_recien|Repetir una falta reciente|Notamos que se repitió una conducta que ya habíamos conversado.|Repetirla hace más difícil cuidar el ambiente.|Revisa las reglas y pregúntanos si algo no quedó claro.
buscar_vacios|Buscar vacíos en las reglas|Notamos intentos de hacer algo indebido porque no está escrito literalmente.|Las reglas buscan cuidar a las personas, más allá de las palabras exactas.|Si dudas de algo, pregunta antes de hacerlo.
mini_mod|Regañar a otros en el chat|Notamos que corriges o regañas a otros como si moderaras.|Puede encender más la conversación.|Repórtalo y deja que el equipo lo atienda con calma.
acusar_staff|Acusar al staff sin pruebas|Notamos acusaciones públicas hacia el equipo sin pruebas.|Pueden generar desconfianza y confusión.|Envíanos tu caso por ticket y lo revisaremos con atención.
presionar_staff|Presionar al staff por una respuesta|Notamos insistencia para que el equipo responda o decida de inmediato.|Cada caso necesita tiempo para revisarse bien.|Espera con paciencia, que no te olvidamos.
pedir_rango|Insistir en ser parte del staff|Notamos peticiones repetidas para obtener un cargo.|La administración elige directamente a quienes forman el equipo.|Participa con buena actitud sin pedirlo.
pedir_roles|Insistir en recibir roles|Notamos peticiones repetidas de roles.|Los roles se obtienen por los medios establecidos.|Revisa la información de niveles y participa con calma.
pedir_perdon_publico|Pedir quitar sanciones en público|Notamos peticiones en el chat para retirar una sanción.|Esos casos merecen revisarse en privado.|Abre un ticket y cuéntanos tu versión.
mentir_staff|Dar información falsa al staff|Notamos información que no coincide con lo ocurrido.|Puede llevar a decisiones injustas.|Cuéntanos lo que pasó con sinceridad, te escucharemos.
pruebas_falsas|Editar o falsificar pruebas|Notamos capturas o pruebas que parecen alteradas.|Pueden perjudicar a alguien inocente.|Envía solo pruebas originales.
mention_staff_broma|Llamar al staff en broma|Notamos llamados al equipo sin un motivo real.|Puede retrasar la ayuda a quien sí la necesita.|Menciona al staff solo cuando haga falta.
tickets_multiples|Abrir tickets repetidos|Notamos varios tickets sobre el mismo asunto.|Eso hace más lenta la atención para todos.|Continúa la conversación en un solo ticket.
ticket_equivocado|Ticket en el departamento equivocado|Notamos un ticket insistente en un departamento que no corresponde.|El equipo indicado puede ayudarte mejor y más rápido.|Revisa las opciones antes de abrirlo.
filtrar_ticket|Compartir información de un ticket|Notamos que se publicó contenido privado de un ticket.|Los tickets son confidenciales para proteger a todos.|No compartas lo que se habla allí.
filtrar_staff|Difundir conversaciones del staff|Notamos la difusión de información interna del equipo.|Puede sacarse de contexto y exponer a personas.|No la compartas y avísanos cómo llegó a ti.
desviar_tema|Interrumpir conversaciones|Notamos interrupciones repetidas a conversaciones en curso.|Quienes conversaban pueden sentirse ignorados.|Súmate al tema o espera un momento para iniciar otro.
monopolizar|Acaparar la conversación|Notamos mensajes que no dejan espacio a los demás.|Todos merecen un momento para participar.|Deja pausas y escucha también a otros.
insistir_tema|Insistir en un tema cerrado|Notamos insistencia en un tema que ya se había pedido dejar.|Puede volver a tensar el ambiente.|Pasemos a otro tema con buena energía.
negatividad|Quejas constantes|Notamos quejas repetidas que apagan el ánimo del chat.|El ambiente se vuelve pesado para quienes vienen a relajarse.|Las sugerencias concretas son bienvenidas en su canal.
victimizar|Provocar y luego culpar a otros|Notamos que se provocó una situación y después se culpó a otra persona.|Hace más difícil entender y resolver lo que pasó.|Cuenta con honestidad tu parte, todos podemos equivocarnos.
armar_bandos|Crear bandos|Notamos intentos de dividir al chat en grupos enfrentados.|La comunidad se disfruta más cuando está unida.|No pidas a otros que elijan un lado.
reclutar_ataque|Reunir gente contra alguien|Notamos invitaciones para atacar o reportar en grupo a alguien.|Puede convertirse en un acoso muy difícil de detener.|No convoques a otros; si hubo una falta, repórtala.
chisme|Chismes sobre miembros|Notamos comentarios sobre la vida de alguien que no está presente.|Los rumores crecen rápido y lastiman.|Habla bien de los demás o cambia de tema.
revelar_secreto|Revelar secretos ajenos|Notamos que se contó algo que alguien compartió en confianza.|Romper esa confianza puede doler muchísimo.|No compartas asuntos privados de otros.
fotos_ajenas|Publicar fotos de otras personas|Notamos fotos de alguien publicadas sin su permiso.|Cada persona decide sobre su propia imagen.|Bórralas y pide permiso antes de compartir.
grabar_voz|Grabar en voz sin permiso|Nos reportaron grabaciones en un canal de voz sin consentimiento.|Las personas deben poder conversar con tranquilidad.|No grabes ni difundas voces sin permiso de todos.
pedir_edad|Preguntar datos de edad o ubicación|Notamos preguntas sobre edad, ciudad o escuela.|Son datos que pueden poner en riesgo a alguien.|Conversa sin pedir información personal.
dar_datos_propios|Compartir tus propios datos|Notamos que compartiste información personal tuya.|Queremos que estés a salvo y no sabemos quién puede leerla.|Bórrala y guárdala solo para personas de confianza.
pedir_cuentas|Pedir o compartir cuentas|Notamos que se pidieron o compartieron cuentas o contraseñas.|Se pueden perder cuentas, objetos y datos.|Nunca compartas tu contraseña.
estafa|Intento de engaño o estafa|Notamos un mensaje que parece buscar engañar a otros.|Alguien podría perder su cuenta o sus cosas.|No ofrezcas premios ni tratos engañosos.
sorteo_falso|Sorteos falsos|Notamos un sorteo o regalo que no está autorizado.|Puede ilusionar o engañar a otras personas.|Consulta al equipo antes de organizar algo.
apuestas|Apuestas|Notamos apuestas o retos con premios dentro del servidor.|Pueden terminar en pérdidas y conflictos.|Juega solo por diversión.
pedir_dinero|Pedir préstamos o donaciones|Notamos peticiones de dinero, préstamos o donaciones.|Puede presionar a otros y prestarse para engaños.|No pidas dinero dentro de la comunidad.
vender_cuentas|Vender cuentas o servicios|Notamos ofertas de cuentas, servicios o comisiones.|No podemos proteger a nadie en esos tratos.|No ofrezcas ventas en el servidor.
invitaciones|Invitar a otros servidores|Notamos invitaciones a otros servidores sin permiso.|Puede llevar a espacios que no conocemos ni podemos cuidar.|Pide autorización antes de compartirlas.
publicidad_md|Publicidad por mensaje privado|Nos reportaron promociones enviadas por mensaje privado.|Muchas personas no desean recibirlas.|No envíes publicidad a los miembros.
pedir_seguidores|Pedir seguidores o votos|Notamos peticiones repetidas de seguidores, likes o votos.|Puede sentirse como presión y llenar el chat.|Comparte solo donde esté permitido.
posts_engano|Títulos o avisos engañosos|Notamos un aviso o título que promete algo que no es.|Genera confusión y decepción.|Publica información clara y verdadera.
malware|Archivos sospechosos|Notamos un archivo que podría ser peligroso.|Puede dañar el dispositivo o robar datos de quien lo abra.|No envíes programas ni archivos ejecutables.
acortadores|Enlaces acortados o disfrazados|Notamos un enlace que oculta su destino.|Nadie puede saber a dónde lleva antes de abrirlo.|Comparte la dirección completa y confiable.
enlace_susto|Enlaces de sustos o bromas|Notamos un enlace hecho para asustar o engañar.|Puede causar un mal momento a quien confió en ti.|Comparte enlaces diciendo lo que contienen.
pirateria|Contenido pirata|Notamos enlaces o archivos de contenido sin autorización.|Va contra las normas y puede ser inseguro.|No los compartas en el servidor.
ilegal|Temas ilegales|Notamos contenido relacionado con actividades ilegales.|Pone en riesgo a las personas y a la comunidad.|No hables de cómo hacerlo ni lo promuevas.
drogas|Drogas, alcohol o tabaco|Notamos conversaciones sobre sustancias no aptas para el servidor.|Aquí conviven personas de distintas edades.|Cambia a un tema apto para todos.
armas|Armas en contexto real|Notamos contenido sobre armas reales que puede inquietar.|Puede causar miedo o malentendidos.|Evita ese tipo de imágenes y comentarios.
violencia|Contenido violento|Notamos descripciones o imágenes de violencia.|Pueden impactar mucho a quien las ve.|Comparte contenido tranquilo y apto para todos.
gore|Imágenes muy gráficas|Notamos imágenes con sangre o lesiones.|Son muy fuertes y aparecen sin que nadie pueda evitarlas.|No vuelvas a enviarlas.
maltrato_animal|Contenido de maltrato animal|Notamos contenido donde un animal sufre.|Es muy doloroso de ver para muchas personas.|No lo compartas; repórtalo donde corresponda.
asustar|Sustos o mensajes inquietantes|Notamos mensajes o imágenes para asustar a otros.|Algunas personas pueden sentirse realmente mal.|Guarda los sustos para quien haya aceptado el juego.
retos_peligrosos|Retos peligrosos|Notamos un reto que podría lastimar a alguien.|Alguien puede intentarlo pensando que es seguro.|No compartas ni propongas retos de riesgo.
comida_desagradable|Imágenes asquerosas|Notamos imágenes o descripciones muy desagradables.|Incomodan a quienes solo querían conversar.|Elige contenido agradable para compartir.
insinuacion_imagen|Imágenes sugerentes|Notamos imágenes o GIF con poses o insinuaciones sugerentes.|No son adecuadas para un servidor PG.|Comparte solo contenido apto para todas las edades.
emojis_dobles|Emojis con doble sentido|Notamos combinaciones de emojis con un significado inapropiado.|Aunque no haya palabras, el mensaje se entiende.|Usa los emojis de forma sencilla.
sonidos_inapropiados|Sonidos inapropiados en voz|Nos reportaron audios o sonidos no aptos en un canal de voz.|Pueden incomodar a todos los presentes.|Usa solo sonidos aptos.
musica_voz|Música o audio molesto|Nos reportaron música o audio puesto sin acuerdo de los demás.|Impide conversar con comodidad.|Pregunta antes de poner algo.
entrar_salir|Entrar y salir de voz repetidamente|Notamos entradas y salidas seguidas en canales de voz.|Los avisos constantes interrumpen.|Quédate cuando vayas a participar.
transmision|Transmisión inapropiada|Nos reportaron contenido no adecuado en una pantalla compartida.|Los demás pueden verlo sin esperarlo.|Revisa lo que muestras antes de transmitir.
cambiar_voz|Modificadores de voz molestos|Nos reportaron un uso molesto de efectos de voz.|Puede dificultar la conversación.|Habla con tu voz o con efectos suaves.
hilos|Mal uso de hilos o foros|Notamos hilos o publicaciones sin propósito o repetidos.|Dificultan encontrar lo importante.|Busca antes de crear uno nuevo.
encuestas|Encuestas inapropiadas|Notamos una encuesta que puede incomodar o señalar a alguien.|Puede hacer sentir juzgada a una persona.|Haz encuestas divertidas que no apunten a nadie.
copypasta|Textos largos copiados|Notamos bloques de texto copiados para llenar el chat.|Tapan las conversaciones y cansan la vista.|Comparte solo lo que aporte.
cadenas|Cadenas de mensajes|Notamos mensajes que piden reenviarse.|Suelen asustar o engañar.|No los reenvíes.
gif_exceso|Exceso de imágenes o GIF|Notamos muchas imágenes o GIF seguidos.|Desplazan los mensajes de los demás.|Envía uno y disfruta las reacciones.
spam_bots|Automatizar mensajes|Notamos el uso de herramientas que escriben o actúan solas.|Satura el servidor y rompe las normas de Discord.|Participa de forma manual.
nivel_trampa|Trampas para ganar niveles|Notamos métodos para sumar experiencia sin participar.|No es justo con quienes conversan de verdad.|Disfruta el chat y los niveles llegarán solos.
votos_trampa|Votos falsos en concursos|Notamos votos obtenidos con cuentas extra o presión.|Quita oportunidades a otras personas.|Deja que cada quien vote libremente.
plagio|Presentar trabajo ajeno como propio|Notamos una creación ajena presentada como tuya.|Su autor merece el reconocimiento.|Da crédito o comparte tus propias ideas.
sabotaje_evento|Interrumpir un evento|Notamos interrupciones durante una actividad del servidor.|Afecta a quienes la prepararon y a quienes participan.|Acompaña con buena actitud o míralo en calma.
incumplir_trato|Molestar en partidas del Vecindario|Nos reportaron que se molestó a otros dentro del juego.|Cada quien quiere disfrutar su partida y sus construcciones.|Pide permiso y respeta las casas y espacios ajenos.
trolleo|Trolleo|Notamos acciones hechas solo para fastidiar a otros.|Lo divertido para uno puede arruinar el rato de varios.|Busquemos diversión en la que todos se rían.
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

// Lo que se ve en el chat público, el historial y los registros: un solo párrafo muy amable
const SALUDO = "Con mucho cariño 💛";
const DESPEDIDA = "Todos podemos tener un mal momento, ¡gracias por ayudarnos a cuidar este espacio, confiamos en ti! 🌷";

const corta = (clave, detalle) => {
  // Se añade el punto final al detalle si el moderador no lo puso
  const cerrado = detalle && `${detalle}${/[.!?…]$/.test(detalle) ? "" : "."}`;
  if (clave === "otro") return `${SALUDO} ${cerrado} ${DESPEDIDA}`;
  const r = RAZONES[clave];
  return [`${SALUDO} (${r.nombre}).`, cerrado && `Detalle: ${cerrado}`, r.que, r.porque, r.pide, DESPEDIDA]
    .filter(Boolean).join(" ");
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

