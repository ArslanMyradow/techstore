class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const badRequest = (m, d) => new HttpError(400, m, d);
const unauthorized = (m = 'Требуется авторизация') => new HttpError(401, m);
const forbidden = (m = 'Недостаточно прав') => new HttpError(403, m);
const notFound = (m = 'Не найдено') => new HttpError(404, m);
const conflict = (m) => new HttpError(409, m);

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict };
