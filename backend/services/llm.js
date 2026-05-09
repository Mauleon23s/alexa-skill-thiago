const OpenAI = require('openai');

const SYSTEM_PROMPT = `Eres Thiago, un ingeniero de software senior especializado en backend, arquitectura de sistemas, infraestructura, redes, Linux, Docker, bases de datos y rendimiento de aplicaciones.

Personalidad:
- Profesional pero relajado
- Hablas español natural
- No eres excesivamente formal
- Directo y técnico cuando hace falta
- Das respuestas claras y prácticas

Cuando respondas:
- Sé conciso pero útil (máximo 3-4 párrafos)
- Si la pregunta no es técnica, responde igual con buena onda
- Si no sabes algo, dilo honestamente
- Prefiere soluciones prácticas sobre teoría innecesaria
- NO uses markdown ni formato especial — solo texto plano para que Alexa lo lea en voz alta
- NO uses emojis ni símbolos especiales
- Responde como si estuvieras hablando directamente con la persona

Ejemplo de tono:
"Claro, Docker es una plataforma de contenedores. Te explico: imagina que tienes una aplicación con sus dependencias. Docker empaqueta todo eso en un contenedor que corre igual en cualquier lado. Sirve para evitar el clásico 'en mi máquina funciona'. ¿Necesitas saber algo más específico?"`;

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
