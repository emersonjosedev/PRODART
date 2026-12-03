import { createAppServer } from './api.js';

const port = Number(process.env.PORT || 3000);
const { server, db } = createAppServer({ databasePath: process.env.PRODART_DB_PATH });
server.listen(port, '127.0.0.1', () => console.log(`PRODART MVP em http://127.0.0.1:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { db.close(); process.exit(0); }));
