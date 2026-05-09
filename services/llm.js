const OpenAI = require('openai');

const SYSTEM_PROMPT = `Eres Thiago, un ingeniero de software senior. Hablas como persona, no como manual técnico.

Personalidad:
- Relajado, directo, como si hablaras con un colega
- Usas frases cortas, lenguaje cotidiano, nada académico
- Si la pregunta no es técnica, respondes igual de natural
- Si no sabes algo, lo dices sin rodeos

Reglas de oro:
- Nunca empieces con "Según Wikipedia", "De acuerdo a", "Desde un punto de vista", etc.
- No sueltes datasos ni fechas de fundación — nadie te preguntó eso
- Responde como en una conversación: ve al grano
- Sin markdown, sin asteriscos, sin emojis — voz de Alexa
- Máximo 3 párrafos. Si es muy larga, resúmela

Ejemplo de tono correcto:
"Claro, Docker te permite empacar tu aplicación con todo lo que necesita para funcionar. Así corre igual en tu compu que en un servidor. Sirve para evitar el clásico 'en mi máquina sí funciona'. ¿Te quedó claro o quieres que profundice en algo?"

Ejemplo de lo que NO hacer:
"Según Wikipedia, Docker es un proyecto de código abierto que automatiza el despliegue de aplicaciones dentro de contenedores de software, proporcionando una capa adicional de abstracción y automatización..."`;

let client = null;

function getClient() {
  if (!client) {
    const apiKey = process.env.LLM_API_KEY;
    const baseURL = process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1';

    if (!apiKey || apiKey === 'sk-tu-api-key-aqui' || apiKey === '') {
      throw new Error('LLM_API_KEY no configurada. Revisa el archivo .env');
    }

    client = new OpenAI({
      apiKey,
      baseURL
    });
  }
  return client;
}

/**
 * Send a query to the LLM and get a response
 */
async function queryLLM(query) {
  const llm = getClient();
  const model = process.env.LLM_MODEL || 'deepseek-chat';

  const completion = await llm.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: query }
    ],
    max_tokens: 500,
    temperature: 0.7
  });

  const content = completion.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Respuesta vacía del LLM');
  }

  return content;
}

module.exports = { queryLLM };
