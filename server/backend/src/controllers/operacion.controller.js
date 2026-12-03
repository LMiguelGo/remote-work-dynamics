const { pool } = require('../db/pool');
const dataSources = require('../repositories/dataSources.repo');
const events = require('../repositories/events.repo');
const {
  construirEstadoDispositivos,
  construirConectividad,
  UMBRAL_EN_VIVO_SEGUNDOS,
} = require('../services/operacion.service');

// Configuracion de operacion del gerente. El esquema no tiene una tabla para ella,
// asi que se guarda en memoria: un PUT la cambia mientras el proceso esta en
// ejecucion, y vuelve a estos valores por defecto cuando se reinicia el contenedor.
const configPorDefecto = {
  umbral_en_vivo_segundos: UMBRAL_EN_VIVO_SEGUNDOS, // ventana para marcar "en vivo"
  ventana_retencion_dias: 30, // retencion visible de eventos en la vista de operacion
};
let configActual = { ...configPorDefecto };

// Claves aceptadas por PUT y su validacion (enteros positivos).
const CLAVES_CONFIG = ['umbral_en_vivo_segundos', 'ventana_retencion_dias'];

// GET /operacion/dispositivos -> estado de todas las fuentes y la persona a la que
// pertenece cada una.
async function dispositivos(req, res) {
  const fuentes = await dataSources.estadoDeFuentes(pool);
  const respuesta = construirEstadoDispositivos(
    fuentes,
    new Date(),
    configActual.umbral_en_vivo_segundos
  );
  return res.json(respuesta);
}

// GET /operacion/conectividad -> QoS e interrupciones por fuente network.
async function conectividad(req, res) {
  const eventosRed = await events.ultimaRedPorFuente(pool);
  const respuesta = construirConectividad(eventosRed);
  return res.json(respuesta);
}

// GET /operacion/config -> configuracion actual (en memoria).
async function obtenerConfig(req, res) {
  return res.json({ config: configActual, persistencia: 'en memoria' });
}

// PUT /operacion/config -> actualiza en memoria las claves conocidas.
async function actualizarConfig(req, res) {
  const cambios = {};
  const errores = [];
  for (const clave of CLAVES_CONFIG) {
    if (req.body && req.body[clave] !== undefined) {
      const valor = Number(req.body[clave]);
      if (!Number.isInteger(valor) || valor <= 0) {
        errores.push(`${clave} debe ser un entero positivo`);
      } else {
        cambios[clave] = valor;
      }
    }
  }
  if (errores.length > 0) {
    return res.status(400).json({ error: 'Configuracion invalida', detalles: errores });
  }
  configActual = { ...configActual, ...cambios };
  return res.json({ ok: true, config: configActual, persistencia: 'en memoria' });
}

module.exports = {
  dispositivos,
  conectividad,
  obtenerConfig,
  actualizarConfig,
};
