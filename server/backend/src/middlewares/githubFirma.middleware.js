const crypto = require('crypto');
const config = require('../config/index');

// Comprueba que el aviso venga de GitHub: GitHub firma el cuerpo crudo con HMAC
// SHA-256 usando la clave del webhook y envia la firma en X-Hub-Signature-256.
// https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries
function exigeFirmaGithub(req, res, next) {
  // En produccion, sin secreto propio la ruta se apaga (fail-closed): el valor de
  // desarrollo esta en el repo y permitiria falsificar avisos.
  if (config.NODE_ENV === 'production' && !process.env.GITHUB_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Webhook de GitHub no configurado' });
  }
  const recibida = req.headers['x-hub-signature-256'];
  if (!recibida || !req.rawBody) return res.status(401).json({ error: 'Firma ausente' });
  const esperada = 'sha256=' +
    crypto.createHmac('sha256', config.GITHUB_WEBHOOK_SECRET).update(req.rawBody).digest('hex');
  // timingSafeEqual lanza un error si los buffers tienen distinta longitud, por eso se
  // compara la longitud antes.
  const a = Buffer.from(recibida), b = Buffer.from(esperada);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Firma invalida' });
  }
  next();
}
module.exports = { exigeFirmaGithub };
