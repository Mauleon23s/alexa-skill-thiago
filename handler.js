const { queryLLM } = require('./services/llm');

/**
 * Handle all Alexa request types
 */
async function handleAlexaRequest(request) {
  const { type } = request.request || {};

  switch (type) {
    case 'LaunchRequest':
      return handleLaunch();
    case 'IntentRequest':
      return handleIntent(request);
    case 'SessionEndedRequest':
      return handleSessionEnd();
    default:
      return handleFallback();
  }
}

function handleLaunch() {
  return buildResponse(
    'Bienvenido. Soy Thiago, tu asistente. Puedes preguntarme lo que quieras. ¿En qué te ayudo?',
    false
  );
}

async function handleIntent(request) {
  const intent = request.request.intent;
  const intentName = intent.name;

  switch (intentName) {
    case 'AskThiagoIntent':
    case 'AMAZON.FallbackIntent':
      return handleQuery(intent);
    case 'AMAZON.HelpIntent':
      return handleHelp();
    case 'AMAZON.StopIntent':
    case 'AMAZON.CancelIntent':
      return handleStop();
    default:
      return handleFallback();
  }
}

async function handleQuery(intent) {
  let query = '';

  if (intent.slots && intent.slots.query && intent.slots.query.value) {
    query = intent.slots.query.value.trim();
  }

  if (!query) {
    // No se capturó texto en el slot — pedimos al LLM que pida clarificación
    try {
      const answer = await queryLLM(
        'El usuario dijo algo pero no se entendió bien. Pídele amablemente que repita la pregunta de otra forma.'
      );
      return buildResponse(answer, false);
    } catch {
      return buildResponse(
        'No te escuché bien. ¿Puedes repetirlo?',
        false
      );
    }
  }

  console.log(`📝 Query: "${query}"`);

  try {
    const answer = await queryLLM(query);
    console.log(`✅ Response received (${answer.length} chars)`);
    return buildResponse(answer, true);
  } catch (err) {
    console.error('LLM Error:', err.message);
    return buildResponse(
      'Lo siento, tuve un problema al procesar tu pregunta. Verifica mi conexión o inténtalo más tarde.',
      true
    );
  }
}

function handleHelp() {
  return buildResponse(
    'Soy Thiago, un ingeniero de software especializado en backend, arquitectura, y sistemas. ' +
    'Puedes preguntarme sobre programación, servidores, bases de datos, o cualquier tema técnico. ' +
    'Por ejemplo: "¿Qué es Docker?" o "¿Cómo optimizar consultas SQL?". ' +
    '¿Qué necesitas saber?',
    false
  );
}

function handleStop() {
  return buildResponse('Hasta luego. Aquí estaré cuando me necesites.', true);
}

function handleSessionEnd() {
  return { version: '1.0', sessionAttributes: {}, response: { shouldEndSession: true } };
}

function handleFallback() {
  return buildResponse(
    'No estoy seguro de cómo responder a eso. Puedes pedir ayuda diciendo "ayuda".',
    true
  );
}

function buildResponse(text, shouldEndSession) {
  // Clean text for SSML (escape special XML chars)
  const cleanText = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // Add speak prosody for more natural voice
  const ssml = `<speak>${cleanText}</speak>`;

  return {
    version: '1.0',
    sessionAttributes: {},
    response: {
      outputSpeech: {
        type: 'SSML',
        ssml
      },
      shouldEndSession,
      card: {
        type: 'Simple',
        title: 'Thiago',
        content: cleanText.substring(0, 500)
      }
    }
  };
}

module.exports = { handleAlexaRequest };
