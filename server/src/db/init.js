import { initDatabase, getPool, isUsingInMemoryDb } from './index.js';

async function main() {
  try {
    await initDatabase({ seedIfEmpty: true });
    console.log(
      `Database initialized (${isUsingInMemoryDb() ? 'in-memory pg-mem' : 'PostgreSQL'}).`
    );
    await getPool().end?.();
    process.exit(0);
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
}

main();
