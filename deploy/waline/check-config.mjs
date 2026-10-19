import { assertServiceConfig } from './config.mjs';
try { assertServiceConfig(process.env); console.log('Service configuration shape checked. Network, mail and database checks are still required.'); }
catch (error) { console.error(error.message); process.exitCode = 1; }
