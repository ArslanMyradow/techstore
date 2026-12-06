const express = require('express');
const multer = require('multer');
const { authenticate, requireRole } = require('../middleware/auth');
const { uploadBuffer } = require('../lib/cloudinary');
const { badRequest } = require('../lib/httpError');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype) ? cb(null, true) : cb(badRequest('Разрешены только jpeg/png/webp/gif')),
});

// POST /api/uploads/images  (multipart/form-data, поле "images", до 10 файлов) -> URL из Cloudinary
router.post('/images', authenticate, requireRole('admin'), upload.array('images', 10), async (req, res) => {
  if (!req.files || !req.files.length) throw badRequest('Приложите файлы в поле "images"');
  const results = await Promise.all(req.files.map((f) => uploadBuffer(f.buffer)));
  res.status(201).json({ urls: results.map((r) => r.secure_url) });
});

module.exports = router;
