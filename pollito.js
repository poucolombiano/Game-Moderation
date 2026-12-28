// Respuestas del pollito cuando alguien etiqueta al bot
const COOLDOWN = 10 * 1000; // por persona
const ultimos = new Map();

// Cada tema: "claves" (sin tildes ni signos) y sus respuestas
const TEMAS = [
  { // ¿Cómo te sientes?
    claves: ["como te sientes", "como estas", "como andas", "como te va", "que tal estas"],
    respuestas: [
      "Pío. Soy un pollito con trabajo de moderador, ¿tú cómo crees? 🐥",
      "De maravilla. Nadie ha roto una regla en los últimos tres segundos.",
      "Amarillo, redondo y cansado. Gracias por preguntar 💛",
      "Bien, hasta que alguien me etiquetó. Ah, mira, fuiste tú.",
      "Con sueño. Los pollitos no deberíamos hacer turnos de noche.",
      "Feliz como pollito con maíz. O sea, pídeme maíz.",
      "Sobreviviendo a base de migajas y mensajes borrados.",
      "Muy bien, pero no se lo digas a nadie, tengo una reputación seria.",
      "Plumas en orden, paciencia en reserva.",
      "Mejor ahora que me preguntas. Qué cursi, borra eso 🐣",
    ],
  },
  { // ¿Qué opinas?
    claves: ["que opinas", "que piensas", "que te parece", "tu opinion"],
    respuestas: [
      "La verdad no me importa, avísame si algo malo está pasando 🐥",
      "Opino que yo debería cobrar en maíz.",
      "Interesantísimo. Casi me quedo despierto.",
      "Mi opinión profesional de pollito es: pío.",
      "Lo pensé muchísimo. Como dos segundos. No tengo nada.",
      "Me parece perfecto, siempre que no tenga que moderarlo.",
      "Sin comentarios. Mi abogado es un pato y no está.",
      "Creo que necesitas otra opinión, preferiblemente de alguien con pulgares.",
      "Diez de diez. No sé de qué hablamos, pero diez de diez.",
      "Yo solo vine por las migajas.",
    ],
  },
  { // ¿Quién eres?
    claves: ["quien eres", "que eres", "eres un bot", "eres real", "eres un pollo", "eres un pollito"],
    respuestas: [
      "Un pollito. Con poderes de moderación. Piénsalo bien.",
      "La autoridad más pequeña y amarilla del vecindario 🐥",
      "Soy el que lee lo que escribes. Saluda.",
      "Un bot, pero con plumas, que es mucho más elegante.",
      "El guardián de este corral.",
      "Tu moderador de confianza, tamaño bolsillo.",
      "Nací de un huevo y de muchas líneas de código.",
      "Un pollito muy ocupado fingiendo que trabaja.",
      "Alguien que no puede volar, pero sí silenciarte. Cariños 💛",
      "Pío Pío, a tu servicio. Más o menos.",
    ],
  },
  { // ¿Qué haces?
    claves: ["que haces", "que estas haciendo", "en que andas"],
    respuestas: [
      "Vigilando. Siempre vigilando 👀",
      "Contando puntos ajenos. Es mi pasatiempo.",
      "Picoteando el suelo del servidor.",
      "Nada, pero con mucha concentración.",
      "Esperando a que alguien escriba algo sospechoso.",
      "Practicando mi pío amenazante.",
      "Haciendo de niñera de este chat.",
      "Buscando maíz. Sin éxito.",
      "Respondiéndote, que no estaba en mis planes.",
      "Empollando ideas. Todavía no sale ninguna.",
    ],
  },
  { // ¿Me quieres?
    claves: ["me quieres", "me amas", "te quiero", "te amo", "somos amigos"],
    respuestas: [
      "Claro, del mismo modo que quiero a las 500 personas de aquí.",
      "Te quiero casi tanto como al maíz. Casi.",
      "Aww. Igual no te voy a quitar puntos 🐥",
      "Somos amigos mientras cumplas las reglas.",
      "Déjame revisar tu historial y te digo.",
      "Sí, pero en modo pollito discreto.",
      "Qué intenso. Toma una pluma y no me pidas más.",
      "Mi corazoncito amarillo dice que sí 💛",
      "Depende. ¿Traes comida?",
      "Te tolero con mucho cariño.",
    ],
  },
];

// Cuando no reconoce la pregunta
const OTRAS = [
  "Pío.",
  "No entendí, pero asentí con mucha seguridad.",
  "Soy un pollito, no una enciclopedia 🐥",
  "Ajá. Cuéntaselo a alguien con orejas.",
  "¿Me etiquetaste para eso? Impresionante.",
  "Guardaré eso en mi cerebrito. Ya se me olvidó.",
  "Si es algo malo, avisa al staff. Si no, pío.",
  "Hmm. Profundo. Demasiado para mi cabeza.",
  "Hola, sí, aquí el pollito. ¿Traes maíz?",
  "Prefiero no declarar.",
];

const limpiar = (t) =>
  t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];


// ── Comandos: @bot <comando> [@usuario] ──
// {a} = quien escribe, {t} = a quién mencionó

// Interacciones con otra persona
const INTERACCIONES = {
  kiss: [
    "{a} le manda un beso a {t}. Qué valiente, con testigos y todo.",
    "{a} intenta besar a {t}. {t} de pronto recuerda que tiene algo que hacer.",
    "Un besito de {a} para {t}. El pollito fingirá que no vio nada 🐥",
    "{a} besa a {t} en la mejilla. Alguien traiga un babero.",
    "{a} lanza un beso a {t}. Cayó al piso. Qué puntería.",
    "Beso de {a} a {t}. Cursilería detectada, activando ventiladores.",
  ],
  hug: [
    "{a} abraza a {t}. Aprieta tanto que parece una llave de lucha.",
    "{a} le da un abrazo a {t}. Nadie lo pidió, pero ahí está.",
    "{t} recibe un abrazo de {a}. Sin devoluciones.",
    "{a} abraza a {t}. Qué bonito. Qué incómodo. Qué largo.",
    "{a} envuelve a {t} como empanada. Ternura certificada.",
    "Abrazo de {a} para {t}. El pollito no está celoso. Para nada.",
  ],
  pat: [
    "{a} acaricia la cabeza de {t}. Buen ser humano, muy bien.",
    "{a} le da palmaditas a {t}. Ya, ya, no fue tu culpa. Bueno, un poco.",
    "{t} recibe caricias de {a}. Solo falta que ronronee.",
    "{a} despeina a {t} con mucho amor y cero permiso.",
    "Pat pat. {a} consuela a {t} de su propia existencia.",
    "{a} acaricia a {t}. Cinco segundos más y le pone collar.",
  ],
  cuddle: [
    "{a} se acurruca con {t}. Espacio personal: eliminado.",
    "{a} y {t} en modo burrito. Qué empalagoso.",
    "{a} se pega a {t} como chicle en zapato.",
    "{t} ahora es la almohada oficial de {a}. Felicidades.",
    "{a} se arrima a {t} buscando calorcito. Cómprate una cobija.",
    "Mimos de {a} para {t}. Me está dando diabetes.",
  ],
  handhold: [
    "{a} toma la mano de {t}. ¡Escándalo en el corral!",
    "{a} agarra la mano de {t}. Ojalá se la haya lavado.",
    "{a} y {t} de la mano. Qué lento va esto, pero bueno.",
    "{a} le toma la mano a {t}. Mano sudada incluida, sin costo.",
    "{t} intenta soltarse. {a} dice que no.",
    "De la manito {a} y {t}. No se me pierdan en el súper.",
  ],
  highfive: [
    "{a} choca los cinco con {t}. Sonó más fuerte que su talento.",
    "{a} levanta la mano y {t} la deja colgada. No, mentira, la chocó.",
    "¡Choca esas! {a} y {t} celebran algo que seguro no era tan importante.",
    "{a} choca los cinco con {t}. Con mis alas no puedo, gracias por recordarlo.",
    "{a} y {t} chocan manos. Fallaron el primer intento, pero nadie lo dirá.",
    "Choque de {a} y {t}. Qué equipo. De qué, no sé.",
  ],
  hi: [
    "Hola, {a}. Qué emoción. Casi me levanto.",
    "{a} saluda a {t}. Alguien que conteste, por caridad.",
    "¡{a} dice hola a {t}! Titular del día.",
    "Hola, {a}. Sí, aquí sigo. No, no traje regalos.",
    "{a} saluda a {t} con entusiasmo. Sospechoso.",
    "Pío, {a}. Es lo máximo que te voy a dar.",
  ],
  bye: [
    "{a} se despide de {t}. Nos vemos en cinco minutos, como siempre.",
    "Chao, {a}. Intentaré sobrevivir. Ya está, lo logré.",
    "{a} le dice adiós a {t}. Qué drama por ir a cenar.",
    "Adiós, {a}. Cierra la puerta que entra frío.",
    "{a} se va. {t}, finge que te importa.",
    "Bye, {a}. Te guardaré el asiento. Es mentira.",
  ],
  bite: [
    "{a} muerde a {t}. ¿No te dan de comer en casa?",
    "Ñam. {a} le pega un mordisco a {t}. Sabe a pollo... qué miedo.",
    "{a} muerde a {t}. Alguien necesita un snack con urgencia.",
    "{t} fue mordido por {a}. Ponle curita y sigue.",
    "{a} confunde a {t} con una galleta.",
    "Mordisco de {a} a {t}. Modales: cero. Dientes: todos.",
  ],
  cheeks: [
    "{a} le jala los cachetes a {t}. Qué tía tan intensa.",
    "{a} pellizca las mejillas de {t}. ¡Pero qué grande estás!",
    "Los cachetes de {t} ahora miden el doble, cortesía de {a}.",
    "{a} aprieta los cachetes de {t} como si fueran antiestrés.",
    "{t} pone cara de puchero mientras {a} juega con su cara.",
    "{a} estira los cachetes de {t}. Elasticidad: impresionante.",
  ],
  feed: [
    "{a} alimenta a {t}. ¿Y mi maíz qué?",
    "{a} le da de comer a {t} haciendo el avioncito. Qué dignidad.",
    "{a} le mete una galleta a {t} en la boca. Sin preguntar sabores.",
    "{t} recibe comida de {a}. Ya lo adoptaron.",
    "{a} comparte su comida con {t}. Era la parte quemada.",
    "Abre grande, {t}. {a} cocinó, así que suerte.",
  ],
  heal: [
    "{a} cura a {t} con una curita de dibujitos. Medicina de punta.",
    "{a} revive a {t}. Lo siento, te toca seguir aquí.",
    "{a} sana a {t}. No pregunten dónde estudió medicina.",
    "{t} recupera salud gracias a {a}. La dignidad no se cura.",
    "{a} le sopla la herida a {t}. Ciencia pura.",
    "{a} cura a {t}. La factura llega en tres días.",
  ],
  poke: [
    "{a} pica a {t}. Y otra vez. Y otra. Qué persona tan ocupada.",
    "Poke. {a} quiere la atención de {t} y no tiene vergüenza.",
    "{a} le hunde un dedo en el cachete a {t}. ¿Se te ofrece algo?",
    "{a} molesta a {t}. Picotear es MI trabajo.",
    "{t}, {a} te está picando. Ignorar solo empeora las cosas.",
    "{a} pica a {t} para ver si sigue vivo. Parece que sí.",
  ],
  tickle: [
    "{a} le hace cosquillas a {t}. La risa suena a tetera.",
    "{t} se retuerce por las cosquillas de {a}. Qué elegancia.",
    "{a} ataca a {t} con cosquillas. Crimen de guerra del corral.",
    "Cuchi cuchi. {a} no respeta a nadie, ni a {t}.",
    "{a} le hace cosquillas a {t} con una pluma mía. Devuélvela.",
    "{t} no aguanta las cosquillas de {a}. Ya anotamos su debilidad.",
  ],
  stare: [
    "{a} mira fijamente a {t}. Parpadea, que asustas.",
    "{a} observa a {t}. Sin decir nada. Normalísimo.",
    "{t}, {a} te está mirando como a un recibo de luz.",
    "{a} clava la mirada en {t}. Duelo de quién pierde más el tiempo.",
    "{a} mira a {t}. Yo miro a {a}. Alguien me mira a mí. Ayuda.",
    "Mirada intensa de {a} a {t}. Se escucha un grillo.",
  ],
  punch: [
    "{a} le da un golpecito a {t}. Con la fuerza de un malvavisco.",
    "{a} lanza un puñetazo de peluche a {t}. Devastador.",
    "Pum. {a} golpea a {t} y se lastima la mano.",
    "{a} le pega a {t} en el hombro. Amor del raro.",
    "{t} recibe un puñito de {a}. Ni se enteró.",
    "{a} ataca a {t}. Daño causado: 1. Ego de {a}: 100.",
  ],
  slap: [
    "{a} cachetea a {t} con un guante de espuma. Muy de telenovela.",
    "¡Plaf! {a} le da una cachetada de caricatura a {t}.",
    "{a} abofetea a {t} con una tortilla. Delicioso y ofensivo.",
    "{t} recibe un manotazo de {a}. Que suene la música dramática.",
    "{a} le da un sopapo imaginario a {t}. Se sintió en el alma.",
    "{a} golpea a {t} con un pescado de goma. Nadie sabe de dónde salió.",
  ],
  smack: [
    "{a} le da un zape a {t}. A ver si así carga.",
    "{a} golpea la cabeza de {t} con un periódico. Suena hueco.",
    "Zas. {a} reinicia a {t}.",
    "{a} le da un coscorrón a {t}. Pedagogía antigua.",
    "{t} recibe un zape de {a}. Se le cayeron dos ideas. Tenía dos.",
    "{a} le pega a {t} con una chancla de cartón. Respeto total.",
  ],
  kick: [
    "{a} patea a {t} hasta la luna. Trae queso.",
    "{a} le da una patadita a {t}. Muy maduro.",
    "{t} sale volando por la patada de {a}. Saluda a las nubes.",
    "{a} intenta patear a {t} y se cae. Poesía.",
    "{a} patea a {t} como balón de domingo. Fue poste.",
    "Patada de caricatura de {a} a {t}. Ojo, no es un kick del servidor.",
  ],
  knockout: [
    "{a} noquea a {t} con un almohadazo. Dulces sueños.",
    "{t} cae ante {a}. Diez, nueve... bah, déjalo dormir.",
    "K.O. {a} vence a {t} aburriéndole con una historia larguísima.",
    "{a} derriba a {t} con un colchón. Exagerado, pero efectivo.",
    "{t} ve pollitos girando tras el golpe de {a}. De nada.",
    "{a} gana por K.O. contra {t}. El premio es un aplauso flojo.",
  ],
  bang: [
    "{a} dispara confeti a {t}. Ahora limpien.",
    "¡Bang! {a} empapa a {t} con una pistola de agua.",
    "{a} apunta a {t} con el dedo y dice pium. {t} actúa fatal su caída.",
    "{a} le lanza un dardo de espuma a {t}. Falló. Obvio.",
    "{a} ataca a {t} con un cañón de burbujas. Letal para el orgullo.",
    "{t} recibe un corchazo de juguete de {a}. Que alguien llame a mamá gallina.",
  ],
  lick: [
    "{a} intenta lamer a {t}. Qué asco. Denegado 🐥",
    "{a}, deja a {t}. No es un helado.",
    "{t} se pone impermeable al ver venir la lengua de {a}.",
    "{a} quiere lamer a {t}. Alguien traiga una paleta, por favor.",
    "{a} le hace slurp al aire cerca de {t}. Perturbador.",
    "No, {a}. {t} no sabe a chicle. Lo que sea que pienses, no.",
  ],
  spank: [
    "{a}, eso no. Aquí somos un corral decente.",
    "Denegado, {a}. {t} se queda con su dignidad.",
    "{a} iba a hacer algo raro, así que le di a {t} un escudo.",
    "Ni lo sueñes, {a}. Mejor chócale los cinco a {t}.",
    "{a}, las manos donde el pollito las vea.",
    "Error 404: nalgadas no disponibles. {t} está a salvo.",
  ],
  splash: [
    "{a} moja a {t}. Ya era hora del baño.",
    "¡Splash! {a} le tira un balde de agua a {t}. Refrescante y grosero.",
    "{t} quedó como sopa gracias a {a}.",
    "{a} salpica a {t}. Los celulares no, por favor.",
    "{a} lanza un globo de agua a {t}. Increíblemente, acertó.",
    "{a} empapa a {t}. Ahora huele a perro mojado.",
  ],
  spray: [
    "{a} rocía a {t} con agua como a gato travieso. ¡Fuera!",
    "Psss. {a} le echa perfume a {t}. Era una indirecta.",
    "{a} rocía a {t} con desodorante. Muy sutil.",
    "{t} recibe espray de brillitos de {a}. Eso no sale nunca.",
    "{a} fumiga a {t} con olor a vainilla. Mejoró bastante.",
    "{a} le aplica antipesadez a {t}. No hizo efecto.",
  ],
};

// Acciones propias
const ACCIONES = {
  banghead: ["{a} se golpea la cabeza contra la pared. La pared pide auxilio.", "{a} usa la frente como martillo. Productivo.", "{a} se da contra el escritorio. Ojalá ahora entre la idea.", "Cabezazo de {a}. Suena a coco.", "{a} pierde neuronas voluntariamente. Que sobren, no sobran.", "{a} golpea la mesa con la cara. Un lunes cualquiera."],
  boom: ["{a} explota todo. Y quién limpia, ¿yo?", "¡BOOM! {a} no sabe resolver las cosas hablando.", "{a} hace estallar el chat con confeti. Qué sutil.", "Explosión cortesía de {a}. Se me chamuscaron las plumas.", "{a} apretó el botón rojo. Decía «no apretar».", "Boom. {a} quería atención y la consiguió."],
  claps: ["{a} aplaude. No sé a qué, pero con fe.", "Clap, clap. {a} celebra lo mínimo.", "{a} aplaude lentamente. Uy, qué sarcasmo.", "Ovación de {a}. Público total: una persona.", "{a} aplaude como foca feliz.", "{a} da un aplauso que nadie pidió. Gracias, supongo."],
  cook: ["{a} cocina algo. Los bomberos ya vienen en camino.", "{a} prepara su especialidad: agua hervida, algo quemada.", "Chef {a} en acción. Esconde los huevos, por favor.", "{a} cocina. El humo es parte de la receta, dice.", "{a} sigue la receta al pie de la letra, pero de otra receta.", "{a} hizo la cena. Qué bueno que existe el domicilio."],
  cry: ["{a} llora. Toma un pañuelo, el de tela no, ese es mío.", "{a} inunda el canal. Traigan flotadores.", "Buaaa. {a} está en su era dramática.", "{a} llora bonito, como en novela de las ocho.", "{a} suelta una lagrimita. Ya, ya, pío pío.", "{a} llora. Si es en serio, habla con alguien de confianza. Si es por el maíz, te entiendo."],
  dab: ["{a} hace un dab. Llegó tarde unos cuantos años.", "Dab de {a}. El museo quiere recuperar ese movimiento.", "{a} hace dab con total seguridad. Qué peligro.", "{a} dabea. Nadie aplaude.", "{a} hizo un dab o está estornudando. Difícil saberlo.", "Dab. {a} cree que aún es genial."],
  dance: ["{a} baila. El piso no se lo merecía.", "{a} mueve el esqueleto sin coordinación alguna.", "{a} baila como si nadie mirara. Lamentablemente, miramos.", "Paso prohibido desbloqueado por {a}.", "{a} baila. Parece que pisó un lego.", "{a} saca los pasos de fiesta familiar."],
  eat: ["{a} come sin invitar. Anotado.", "{a} devora como si le fueran a quitar el plato.", "Ñam ñam. {a} mastica con mucho volumen.", "{a} está comiendo. Otra vez. Bien por ti.", "{a} come maíz. Ese. Era. Mío.", "{a} se sirve por cuarta vez. Es «la última»."],
  facepalm: ["{a} se tapa la cara. Yo llevo así desde que llegué.", "Facepalm de {a}. Se oyó hasta acá.", "{a} no puede creer lo que leyó. Bienvenido al chat.", "{a} se da en la cara. Autocrítica pura.", "{a} suspira con la mano en la frente. Comprensible.", "Mano, cara. {a} ha visto demasiado."],
  fly: ["{a} vuela. Presumido. Yo tengo alas y ni así.", "{a} despega sin permiso de la torre de control.", "{a} surca los cielos. Cuidado con los cables.", "{a} vuela alto. El aterrizaje es otro tema.", "{a} flota por ahí. Con los pies en la tierra nunca estuvo.", "{a} intenta volar aleteando. Qué ternura."],
  glare: ["{a} frunce el ceño. Qué miedo. Bueno, no.", "{a} fulmina el chat con la mirada.", "Mirada asesina de nivel cachorro por parte de {a}.", "{a} mira feo. Se le va a quedar así la cara.", "{a} entrecierra los ojos. O está molesto o necesita gafas.", "{a} lanza rayos por los ojos. No funcionan."],
  jump: ["{a} salta de alegría. Alguien encontró Wi-Fi.", "Boing. {a} rebota sin motivo aparente.", "{a} salta. Los vecinos de abajo lo odian.", "{a} brinca como pulga con café.", "{a} salta muy alto: casi cinco centímetros.", "{a} da saltitos. Qué energía tan innecesaria."],
  laugh: ["{a} se ríe. Probablemente de su propio chiste.", "JAJA de {a}. Se le salió el jugo por la nariz.", "{a} se carcajea. El chiste ni era bueno.", "{a} ríe como gaviota atragantada.", "{a} se ríe solo mirando la pantalla. Normal.", "{a} no para de reír. Revisen qué comió."],
  like: ["{a} da su aprobación. Ya podemos dormir tranquilos.", "👍 de {a}. El mundo esperaba ansioso.", "A {a} le gusta. Imprimamos el certificado.", "{a} levanta el pulgar. Yo no tengo, presumido.", "{a} aprueba. Sin leer, seguramente.", "Like de {a}. Una obra maestra del esfuerzo mínimo."],
  play: ["{a} se pone a jugar. La tarea puede esperar, claro.", "{a} juega y pierde. Culpa del lag, obvio.", "{a} enciende la consola. Adiós, vida social.", "«Una partida más», dijo {a} hace seis horas.", "{a} juega Bloxburg y trabaja gratis. Gran plan.", "{a} está jugando. No molesten a la leyenda (de los tutoriales)."],
  pout: ["{a} hace puchero. Con eso no paga nada.", "{a} infla los cachetes. Parece pez globo.", "Puchero de {a}. Funciona cero por ciento.", "{a} hace trompita. Pide lo que quieres y ya.", "{a} se enfurruña. Qué adulto.", "{a} pone carita de pollito triste. Eso tiene derechos de autor: míos."],
  run: ["{a} sale corriendo. Alguien mencionó ejercicio y se confundió.", "{a} huye de sus responsabilidades a toda velocidad.", "Fiuuu. {a} se fue. Volverá cuando haya comida.", "{a} corre como si debiera plata.", "{a} corre tres metros y pide oxígeno.", "{a} escapa. ¿Qué hiciste?"],
  sing: ["{a} canta. Los vidrios presentan una queja.", "{a} desafina con pasión. La pasión no alcanza.", "🎵 {a} canta. Yo me tapo lo que sea que tenga por oídos.", "{a} canta como en la ducha, pero sin agua que lo calle.", "Concierto de {a}. No hay reembolsos.", "{a} canta una nota que la ciencia desconoce."],
  sip: ["{a} toma un sorbito. Huele a chisme.", "Sip. {a} bebe mientras observa el drama.", "{a} sorbe ruidosamente. Qué fino.", "{a} toma juguito con cara de saber algo.", "{a} da un sorbo y no opina. Primera vez.", "{a} bebe chocolate caliente. Se quemó la lengua."],
  sleep: ["{a} se duerme. Por fin, silencio.", "Zzz. {a} ronca en el canal.", "{a} se va a dormir «temprano». Son las 4 a. m.", "{a} cae rendido después de no hacer nada.", "{a} duerme. Aprovechen para hablar mal... es broma, hay reglas.", "{a} hiberna. Despiértenlo en primavera."],
  smug: ["{a} pone cara de superioridad. ¿Con qué méritos?", "{a} sonríe como quien ganó una discusión imaginaria.", "Qué carita de sabelotodo, {a}.", "{a} se cree mucho hoy. Que alguien le recuerde el ayer.", "{a} presume sin decir nada. Talento.", "{a} levanta la ceja. Uy, el protagonista."],
  think: ["{a} está pensando. Huele a quemado.", "{a} piensa. Denle tiempo, es la primera vez.", "Cargando ideas de {a}... 2 %.", "{a} se rasca la barbilla muy intelectualmente.", "{a} medita. O se quedó en blanco.", "{a} piensa tanto que se le fue la señal."],
  vomit: ["{a} vomita arcoíris. Alguien vio algo muy cursi.", "Puaj. {a}, el trapeador está al fondo.", "{a} devuelve el almuerzo. Qué detalle tan innecesario.", "{a} no soportó tanta cursilería.", "{a} se puso verde. No le den más vueltas.", "{a} hace «blergh». Si es en serio, ve a descansar."],
  wag: ["{a} mueve la colita. ¿Desde cuándo tienes cola?", "{a} menea la cola de felicidad. Qué fácil eres de contentar.", "La cola de {a} va a mil. Hay galletas cerca.", "{a} mueve la cola y tira un florero.", "{a} está tan feliz que parece cachorro.", "Meneo de cola de {a}. Yo tengo plumitas, gana usted."],
  wink: ["{a} guiña un ojo. ¿O te entró una basurita?", "Guiño de {a}. Nadie entendió la señal.", "{a} intenta guiñar y cierra los dos ojos.", "😉 {a} cree que eso fue muy sutil.", "{a} guiña el ojo. Sospechosísimo.", "{a} hace un guiño de vendedor de autos."],
};

// Reacciones
const REACCIONES = {
  angry: ["{a} se enoja. Tiembla el corral. No.", "{a} está que echa humo. Abran una ventana.", "Uy, {a} se puso bravo. Cuenta hasta diez, o hasta mil.", "{a} infla las venitas. Qué intensidad.", "{a} está furioso. Probablemente por algo minúsculo.", "Grr. {a} da miedo nivel hámster."],
  baka: ["{a} grita ¡BAKA! Y ya se siente en un anime.", "¡Baka! dice {a}, con acento dudoso.", "{a} suelta un baka al aire. El aire no responde.", "{a} aprendió una palabra en japonés y no la soltará.", "¡B-baka! {a}, nadie te preguntó, tsundere.", "{a} dice baka. Muy bilingüe todo."],
  blush: ["{a} se sonroja. Como tomate con Wi-Fi.", "Mira a {a}, todo colorado. Qué fue lo que leíste.", "{a} se pone rojo y dice que es el calor.", "{a} se esconde detrás de sus manos. Muy discreto.", "Cachetes encendidos en {a}. Ahorramos en luz.", "{a} se sonroja. Aquí hay chisme."],
  bored: ["{a} se aburre. Ordena tu cuarto, mira qué solución.", "{a} bosteza. Gracias por el aporte.", "Aburrimiento extremo en {a}: está hablando con un pollito.", "{a} cuenta las rayas del techo. Van 12.", "{a} no tiene nada que hacer y quiere que lo sepamos.", "{a} se derrite de aburrimiento. Recójanlo con cuchara."],
  confused: ["{a} no entiende nada. Novedad.", "¿Eh? {a} se perdió hace tres mensajes.", "{a} tiene más signos de pregunta que respuestas.", "{a} ladea la cabeza como perrito.", "{a} está confundido. Le explico: pío.", "{a} leyó dos veces y quedó peor."],
  disgust: ["{a} pone cara de asco. Alguien dijo pizza con piña, seguro.", "Iugh, dice {a}, muy exigente hoy.", "{a} arruga la nariz. No fui yo.", "{a} está asqueado. Como yo con tanto drama.", "{a} mira eso como media sin pareja.", "Guácala de {a}. Crítico gastronómico."],
  drunk: ["{a} actúa mareado. Aquí solo servimos jugo.", "{a} se tambalea. Deja de dar vueltas en la silla.", "{a} se pasó de jugo de manzana. Qué escándalo.", "Control de calidad: {a} solo tiene sueño.", "{a} habla enredado. Toma agua y siéntate.", "{a} se cree en una fiesta. Es leche chocolatada."],
  fail: ["{a} falló. Que nadie se sorprenda.", "F por {a}. Lo intentó, más o menos.", "{a} se cayó con estilo. Sin el estilo.", "Fracaso de {a} registrado para la posteridad.", "{a} lo arruinó. Pero con mucha confianza.", "{a}: intento 1, desastre 1."],
  happy: ["{a} está feliz. Qué sospechoso.", "{a} irradia alegría. Traigan gafas de sol.", "Alguien está contento: {a}. Disfrútalo, dura poco.", "{a} sonríe como si no hubiera tareas.", "{a} está feliz. Me alegro. Un poquito. No se acostumbre.", "Yupi, dice {a}. Yupi, digo yo, sin moverme."],
  lewd: ["{a}, este es un corral PG. Lávate el cerebrito 🧼", "No sé qué estás pensando, {a}, pero no.", "{a} recibe un chorro de agua bendita preventiva.", "Alto ahí, {a}. Piensa en pollitos.", "{a}, las reglas están arriba. Léelas despacio.", "Pensamientos raros de {a} detectados y enviados a la basura."],
  nope: ["{a} dice que no. Discusión cerrada, al parecer.", "Nop. {a} ni lo va a considerar.", "{a} hace una X con los brazos.", "{a} rechaza eso con todo su ser.", "No, gracias, dice {a}, y se va muy digno.", "{a} vio eso y eligió la paz."],
  peek: ["{a} se asoma. Te vemos, detective.", "👀 {a} espía el chat sin participar. Clásico.", "{a} mira desde la esquina creyéndose invisible.", "{a} echa un ojito. Devuélvelo después.", "{a} asoma la cabeza, ve el drama y lo disfruta.", "{a} chismoseando en silencio. Profesional."],
  psycho: ["{a} libera su locura interior. Era muy chiquita.", "{a} se ríe como villano de caricatura.", "{a} acomoda sus galletas por orden alfabético. Aterrador.", "Modo caos activado en {a}. Va a cambiar de foto de perfil.", "{a} perdió la cordura. Revisen bajo el sofá.", "{a} se cree villano. Le falta el gato."],
  sad: ["{a} está triste. Ven, te presto un ala.", "{a} mira por la ventana como en videoclip.", "Nube gris sobre {a}. Traigan sombrilla y galletas.", "{a} suspira. Un chocolate no resuelve todo, pero ayuda.", "{a} anda bajoneado. Sin chistes: habla con alguien que te quiera.", "{a} está triste. El pollito te acompaña, pero no lo cuentes."],
  scared: ["{a} se asusta. Era una sombra. La suya.", "¡Ay! {a} saltó por una notificación.", "{a} tiembla como gelatina.", "{a} se esconde detrás del pollito. Mala elección.", "Valentía de {a}: no encontrada.", "{a} vio un bug y casi se desmaya."],
  scream: ["{a} grita. Mis oídos imaginarios sangran confeti.", "AAAAA, dice {a}. Muy elocuente.", "{a} pega un grito. Era una cucaracha de mentira.", "{a} grita al vacío. El vacío pide silencio.", "Volumen de {a}: megáfono de mercado.", "{a} chilla. Usa tu voz de interior, por favor."],
  shrug: ["{a} se encoge de hombros. Qué aporte tan sólido.", "¯\\_(ツ)_/¯ {a} no sabe y no le interesa.", "{a} dice «ni idea» con mucho orgullo.", "A {a} le da igual. Admirable.", "{a} encoge los hombros. Yo ni hombros tengo.", "{a} se lava las alas del asunto."],
  smile: ["{a} sonríe. ¿Qué hiciste?", "Sonrisa de {a}. Bonita. Sospechosa.", "{a} sonríe con un pedacito de cilantro en el diente.", "{a} muestra los dientes. Comercial de pasta dental.", "{a} sonríe solo. Seguro recordó un meme.", "Qué sonrisa, {a}. Guárdala para la foto."],
  teehee: ["{a} hace jiji. Algo tramas.", "Teehee de {a}. Escondan las galletas.", "{a} se ríe bajito. Culpable de algo.", "Jiji, dice {a}, sin explicar nada.", "{a} suelta una risita de travesura cumplida.", "{a} cree que con un jiji se salva. No."],
  thinking: ["{a} reflexiona profundamente sobre qué almorzar.", "{a} está en modo filósofo de ducha.", "Silencio, {a} medita si las gallinas tienen lunes.", "{a} le da mil vueltas a algo sin importancia.", "{a} analiza el universo. El universo pide que no.", "{a} está tan pensativo que casi parece inteligente."],
  wasted: ["WASTED. {a} no sobrevivió al lunes.", "{a} quedó fuera de combate por un examen.", "Pillaron a {a}. Ni disimular sabe.", "{a}: derrotado por un escalón.", "Fin de la partida para {a}. Insertar galleta.", "{a} quedó en la lona. La lona no tiene la culpa."],
};

const BOLA8 = [
  "Sí. Lamentablemente.",
  "No. Y me sorprende que preguntes.",
  "Puede ser, si por fin haces algo al respecto.",
  "La bola dice que sí, pero la bola miente mucho.",
  "Ni en tus sueños, y eso que sueñas raro.",
  "Claro, el mismo día en que yo vuele.",
  "Pregunta otra vez, estaba fingiendo que escuchaba.",
  "Todo apunta a que sí. Qué aburrido.",
  "Mis fuentes (un pato) dicen que no.",
  "Probablemente. No me hagas responsable.",
];

// Cuando una interacción no tiene a quién
const SIN_OBJETIVO = [
  "¿A quién, {a}? ¿Al aire? Menciona a alguien.",
  "{a}, te faltó la víctima. Etiqueta a una persona.",
  "Muy bonito, pero ¿con quién? Usa @alguien.",
  "{a} intenta interactuar con la nada. Qué escena.",
  "No leo mentes, {a}. Menciona a alguien.",
  "Falta un @usuario, genio. Con cariño.",
];
const A_SI_MISMO = [
  "{a}, ¿contigo? Necesitas más amigos.",
  "Hacértelo a ti mismo es triste hasta para mí, {a}.",
  "{a} se busca a sí mismo. Terapia de autoservicio.",
  "No, {a}. Elige a otra persona.",
  "{a} lo intenta consigo mismo y falla. Increíble.",
  "Eso no cuenta, {a}. Menciona a alguien más.",
];
const AL_BOT = [
  "¿A mí, {a}? Soy personal autorizado, no peluche.",
  "{a}, manos fuera del moderador 🐥",
  "Lo esquivo con mi agilidad de pollito. Fallaste, {a}.",
  "Anotado en mi libreta de rencores, {a}.",
  "Qué confianzas, {a}. Cobro en maíz.",
  "Intentas eso conmigo, {a}. Atrevido.",
];

// Nombres en español -> comando
const ALIAS = {
  hola: "hi", holi: "hi", saludar: "hi", adios: "bye", chao: "bye",
  beso: "kiss", besar: "kiss", abrazo: "hug", abrazar: "hug", caricia: "pat", acariciar: "pat",
  morder: "bite", golpe: "punch", cachetada: "slap", zape: "smack", patada: "kick", kickbutt: "kick", kill: "knockout",
  cosquillas: "tickle", picar: "poke", mojar: "splash", curar: "heal", alimentar: "feed",
  bailar: "dance", cantar: "sing", dormir: "sleep", llorar: "cry", reir: "laugh", gaming: "play", jugar: "play",
  enojo: "angry", triste: "sad", feliz: "happy", bola8: "8ball",
};
// Estos funcionan aunque no se mencione a nadie
const SIN_MENCION = ["hi", "bye"];

const poner = (frase, a, t) => frase.replaceAll("{a}", a).replaceAll("{t}", t);

const AYUDA = [
  "**Comandos del pollito** (escribe `@pollito comando`)",
  `**Con alguien:** ${Object.keys(INTERACCIONES).join(", ")}`,
  `**Acciones:** ${Object.keys(ACCIONES).join(", ")}`,
  `**Reacciones:** ${Object.keys(REACCIONES).join(", ")}`,
  "**Otros:** 8ball, ayuda",
].join("\n");

// Devuelve la respuesta del comando, o null si la frase no es un comando
function responderComando(m, frase) {
  const primera = frase.split(" ")[0];
  const tiene = (obj) => Object.prototype.hasOwnProperty.call(obj, primera);
  const cmd = tiene(ALIAS) ? ALIAS[primera] : primera;
  const es = (obj) => Object.prototype.hasOwnProperty.call(obj, cmd);
  const a = `<@${m.author.id}>`;

  if (cmd === "ayuda" || cmd === "help") return AYUDA;
  if (cmd === "8ball") return alAzar(BOLA8);
  if (es(ACCIONES)) return poner(alAzar(ACCIONES[cmd]), a, "");
  if (es(REACCIONES)) return poner(alAzar(REACCIONES[cmd]), a, "");
  if (!es(INTERACCIONES)) return null;

  const botId = m.client.user.id;
  const menciones = [...m.content.matchAll(/<@!?(\d+)>/g)].map((x) => x[1]);
  const otro = menciones.find((id) => id !== botId);
  const alBot = !otro && menciones.filter((id) => id === botId).length > 1;

  if (SIN_MENCION.includes(cmd)) return poner(alAzar(INTERACCIONES[cmd]), a, otro ? `<@${otro}>` : "todos");
  if (alBot) return poner(alAzar(AL_BOT), a, "");
  if (!otro) return poner(alAzar(SIN_OBJETIVO), a, "");
  if (otro === m.author.id) return poner(alAzar(A_SI_MISMO), a, "");
  return poner(alAzar(INTERACCIONES[cmd]), a, `<@${otro}>`);
}

async function pollito(m) {
  if (m.author.bot || m.system || !m.guildId) return;
  // Solo si lo etiquetan escribiendo @bot (no cuenta @everyone ni responder a un mensaje suyo)
  const mencion = new RegExp(`<@!?${m.client.user.id}>`);
  if (!mencion.test(m.content)) return;

  const ahora = Date.now();
  if (ahora - (ultimos.get(m.author.id) || 0) < COOLDOWN) return; // en cooldown: lo ignora
  ultimos.set(m.author.id, ahora);

  // Sin menciones (usuarios, roles o canales) para leer el texto
  const frase = limpiar(m.content.replace(/<(@[!&]?|#)\d+>/g, " "));
  const tema = TEMAS.find((t) => t.claves.some((c) => ` ${frase} `.includes(` ${c} `)));
  const esSaludo = ["hola", "holi", "hi"].includes(frase.split(" ")[0]);
  // "hola, ¿cómo estás?" responde a la pregunta, no solo al saludo
  const comando = tema && esSaludo ? null : responderComando(m, frase);

  await m.reply({
    content: comando ?? alAzar(tema ? tema.respuestas : OTRAS),
    allowedMentions: { parse: [], repliedUser: true },
  });
}

module.exports = pollito;

