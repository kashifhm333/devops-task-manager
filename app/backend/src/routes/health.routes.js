const express = require('express');
const { getDBStatus } = require('../config/db');
const { env } = require('../config/env');

const router = express.Router();

router.get('/', (_req, res) => {
  const dbStatus = getDBStatus();
  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    environment: env.NODE_ENV,
    database: dbStatus,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;

