# 🎯 Alexa Skill — Asistente Thiago

Skill custom de Alexa que te permite hablar con Thiago (ingeniero de software senior) a través de tu Echo.

## Arquitectura

```
Tú → Echo → Alexa Cloud → Backend (Node.js) → OpenAI → Respuesta → Echo
```

## 1. Backend — Montar y probar local

```bash
cd backend
cp .env.example .env
# Editar .env y poner tu OPENAI_API_KEY
npm install
npm start
```

El servidor corre en `http://localhost:3000`.

### Probar localmente

```bash
curl -X POST http://localhost:3000/alexa \
  -H "Content-Type: application/json" \
  -d '{
    "version": "1.0",
    "session": {},
    "context": {},
    "request": {
      "type": "IntentRequest",
      "intent": {
        "name": "AskThiagoIntent",
        "slots": {
          "query": {
            "name": "query",
            "value": "Qué es Docker"
          }
        }
      }
    }
  }'
```

## 2. Desplegar

**Opción A — Railway (recomendado, fácil)**
1. Sube este repo a GitHub
2. Conecta Railway al repo
3. Configura `OPENAI_API_KEY` como variable de entorno
4. Railway te da una URL pública tipo `https://thiago-skill.up.railway.app`

**Opción B — VPS propio**
```bash
# Instalar pm2 para mantener el proceso vivo
npm install -g pm2
pm2 start index.js --name thiago-alexa
pm2 save
pm2 startup
```

Usa nginx como reverse proxy con SSL (Certbot).

**Opción C — ngrok (para pruebas rápidas)**
```bash
ngrok http 3000
# Te da una URL pública tipo https://abc123.ngrok.io
```

## 3. Crear el Skill en Alexa Developer Console

1. Ve a https://developer.amazon.com/alexa/console/ask
2. Inicia sesión con tu cuenta de Amazon
3. **Crear Skill** → "Asistente Thiago"
4. Idioma: Español (España) o Español (México)
5. Modelo: **Custom**
6. Método: **Provision your own** (no Alexa-hosted)

### Configurar Interaction Model

7. En la pestaña **Interaction Model** → **JSON Editor**
8. Pega el contenido de `skill/interaction-model.json`
9. Guarda y presiona **Build Model**

### Configurar Endpoint

10. Ve a **Endpoint**
11. Selecciona **HTTPS**
12. Pega tu URL: `https://tu-dominio.com/alexa`
13. En **SSL Certificate**: selecciona **Wildcard**

### Probar

14. Ve a la pestaña **Test**
15. Asegúrate que el dropdown diga **Development**
16. Escribe o habla: *"abre asistente thiago"*
17. Luego: *"qué es docker"*

## 4. Probar en tu Echo real

Una vez el skill está en modo Development, está disponible en todos tus Echos asociados a la cuenta de desarrollador.

Solo di:
> *"Alexa, abre Asistente Thiago"*
> *"¿Qué es Docker?"*
> *"Explícame cómo funciona una API REST"*

## Variables de Entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | 3000 |
| `LLM_API_KEY` | API Key del proveedor LLM | **Requerida** |
| `LLM_BASE_URL` | URL base del API (OpenAI-compatible) | `https://api.deepseek.com/v1` |
| `LLM_MODEL` | Modelo a usar | `deepseek-chat` |

## Compatibilidad

El backend funciona con **cualquier proveedor compatible con OpenAI API**:

| Proveedor | `LLM_BASE_URL` | `LLM_MODEL` |
|-----------|----------------|-------------|
| DeepSeek | `https://api.deepseek.com/v1` | `deepseek-chat` |
| OpenRouter | `https://openrouter.ai/api/v1` | `deepseek/deepseek-chat` |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |

## Notas

- El skill en modo **Development** solo funciona en los dispositivos de la cuenta que lo creó
- Para publicarlo globalmente, hay que pasar el proceso de certificación de Amazon
- DeepSeek es económico (~$0.14/1M tokens input) y viene configurado por defecto
- La personalidad de Thiago está configurada en el system prompt del LLM
