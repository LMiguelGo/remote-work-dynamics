const { Pool } = require('pg');
const config = require('../config/index');

const pool = new Pool({ connectionString: config.DATABASE_URL });

// pg emite 'error' cuando falla un cliente inactivo del pool, por ejemplo si se
// reinicia la base de datos. Sin este manejador el proceso de Node se detendria.
// https://node-postgres.com/apis/pool#error
pool.on('error', (err) => {
  console.error('Error inesperado en el pool de Postgres:', err.message);
});

function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
