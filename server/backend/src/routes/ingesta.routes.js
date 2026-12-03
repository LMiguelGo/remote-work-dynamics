// Rutas de ingesta, montadas en /api/ingesta. No usan sesion JWT: /esp32, / y /jira
// se autentican con el token compartido y /github con la firma HMAC del webhook.
// Todas pasan por el mismo limite de peticiones por IP.

const { exigeFirmaGithub } = require('../middlewares/githubFirma.middleware');
const express = require('express');
const { exigeTokenIngesta } = require('../middlewares/ingesta.middleware');
const { exigeJson, validarCon } = require('../middlewares/validacion.middleware');
const { validarLecturaIngesta, validarEventoIngesta } = require('../utils/validacion');
const { crearLimitador } = require('../middlewares/rateLimit.middleware');
const ingestController = require('../controllers/ingest.controller');

const router = express.Router();

// Limite mas holgado que el del login (OWASP API4: Unrestricted Resource
// Consumption): 60 lecturas por minuto por IP. Acota abuso sin ahogar el envio
// periodico normal del ESP32.
const limitadorIngesta = crearLimitador({
  windowMs: 60 * 1000,
  max: 60,
  mensaje: 'Demasiadas lecturas en poco tiempo. Reduzca la frecuencia de envio.',
});

// Lecturas del ESP32: limite, token, JSON y validacion de la lectura antes del
// controlador.
router.post(
  '/esp32',
  [limitadorIngesta, exigeTokenIngesta, exigeJson, validarCon(validarLecturaIngesta)],
  async (req, res, next) => {
    try {
      await ingestController.ingestarEsp32(req, res);
    } catch (err) {
      next(err);
    }
  }
);

// Ingesta generica por contrato (montada en /api/ingesta -> POST /api/ingesta).
// La usan los conectores que ya hablan el contrato del equipo, como el de Jira.
// Misma cadena de seguridad que /esp32: limite, token, json y validacion.
router.post(
  '/',
  [limitadorIngesta, exigeTokenIngesta, exigeJson, validarCon(validarEventoIngesta)],
  async (req, res, next) => {
    try {
      await ingestController.ingestarEvento(req, res);
    } catch (err) {
      next(err);
    }
  }
);

// Webhook de GitHub: no usa el token de ingesta, lo autentica la firma HMAC del
// cuerpo crudo (req.rawBody, que guarda app.js).
router.post('/github', [limitadorIngesta, exigeFirmaGithub], async (req, res, next) => {
  try {
    await ingestController.ingestarGithub(req, res);
  } catch (err) {
    next(err);
  }
});

// Avisos de Jira Automation: el backend los traduce al contrato. Se distingue de
// POST /api/ingesta, que recibe eventos que el conector ya envia en el contrato.
router.post('/jira', [limitadorIngesta, exigeTokenIngesta, exigeJson], async (req, res, next) => {
  try {
    await ingestController.ingestarJira(req, res);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
