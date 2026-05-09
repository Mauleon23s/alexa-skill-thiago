require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { handleAlexaRequest } = require('./handler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf.toString();
  }
}));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', skill: 'thiago-alexa' });
});

// Alexa endpoint
app.post('/alexa', async (req, res) => {
  try {
    const response = await handleAlexaRequest(req.body);
    res.json(response);
  } catch (err) {
    console.error('Error handling Alexa request:', err);
    res.json({
      version: '1.0',
      sessionAttributes: {},
      response: {
        outputSpeech: {
          type: 'SSML',
          ssml: `<speak>Lo siento, tuve un problema al procesar tu solicitud. Intenta de nuevo.</speak>`
        },
        shouldEndSession: true
      }
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🔊 Thiago Alexa Skill running on port ${PORT}`);
  console.log(`   Endpoint: POST http://0.0.0.0:${PORT}/alexa`);
});
