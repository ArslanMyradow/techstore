const config = require('./config');
const app = require('./app');
const prisma = require('./lib/prisma');

const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`TechStore API запущен: http://localhost:${config.port}  (docs: /api/docs)`);
});

async function shutdown(signal) {
  console.log(`${signal} получен, останавливаемся...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
