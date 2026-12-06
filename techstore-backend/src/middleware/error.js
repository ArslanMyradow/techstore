const { ZodError } = require('zod');
const { HttpError } = require('../lib/httpError');

function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Маршрут ${req.method} ${req.originalUrl} не найден` } });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        message: 'Ошибка валидации',
        details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      },
    });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: { message: 'Файл слишком большой (макс. 5 МБ)' } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Некорректный JSON' } });
  }
  console.error(err);
  res.status(500).json({ error: { message: 'Внутренняя ошибка сервера' } });
}

module.exports = { notFoundHandler, errorHandler };
