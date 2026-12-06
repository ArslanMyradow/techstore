const { v2: cloudinary } = require('cloudinary');
const config = require('../config');
const { HttpError } = require('./httpError');

const { cloudName, apiKey, apiSecret, folder } = config.cloudinary;
const enabled = Boolean(cloudName && apiKey && apiSecret);

if (enabled) {
  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

function uploadBuffer(buffer) {
  if (!enabled) {
    throw new HttpError(503, 'Cloudinary не настроен (CLOUDINARY_* переменные окружения)');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

module.exports = { uploadBuffer, enabled };
