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

async function pollito(m) {
  if (m.author.bot || m.system || !m.guildId) return;
  // Solo si lo etiquetan escribiendo @bot (no cuenta @everyone ni responder a un mensaje suyo)
  const mencion = new RegExp(`<@!?${m.client.user.id}>`, "g");
  if (!mencion.test(m.content)) return;

  const ahora = Date.now();
  if (ahora - (ultimos.get(m.author.id) || 0) < COOLDOWN) return; // en cooldown: lo ignora
  ultimos.set(m.author.id, ahora);

  const frase = ` ${limpiar(m.content.replace(mencion, " "))} `;
  const tema = TEMAS.find((t) => t.claves.some((c) => frase.includes(` ${c} `)));
  await m.reply({ content: alAzar(tema ? tema.respuestas : OTRAS), allowedMentions: { parse: [], repliedUser: true } });
}

module.exports = pollito;
