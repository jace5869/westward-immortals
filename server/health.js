'use strict';
/* For the container's health check: 0 when the server answers, 1 when it does not. */
const q = require('http').get({ host: '127.0.0.1', port: process.env.PORT || 8080, path: '/healthz', timeout: 4000 }, s => { s.resume(); process.exit(s.statusCode === 200 ? 0 : 1); });
q.on('error', () => process.exit(1)); q.on('timeout', () => process.exit(1));
