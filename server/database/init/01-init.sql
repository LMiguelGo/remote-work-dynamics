-- Activa TimescaleDB. Va antes de 02-schema.sql porque el esquema la usa para crear
-- la hypertable de events.
CREATE EXTENSION IF NOT EXISTS timescaledb;