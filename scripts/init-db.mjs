import { openDatabase, defaultDatabasePath } from '../src/db.js';
const db = openDatabase(process.env.PRODART_DB_PATH || defaultDatabasePath);
console.log(`Banco inicializado: ${process.env.PRODART_DB_PATH || defaultDatabasePath}`);
console.log(`Feiras: ${db.prepare('SELECT COUNT(*) AS total FROM fairs').get().total}`);
db.close();
