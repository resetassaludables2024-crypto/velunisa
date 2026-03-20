const express = require('express');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('../cloudinary');

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/subir', upload.single('imagen'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se envió imagen' });

    const resultado = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: 'velunisa', transformation: [{ width: 800, crop: 'limit' }, { quality: 'auto' }] },
        (error, result) => { if (error) reject(error); else resolve(result); }
      ).end(req.file.buffer);
    });

    res.json({ url: resultado.secure_url, public_id: resultado.public_id });
  } catch (e) {
    res.status(500).json({ error: 'Error al subir imagen' });
  }
});

router.delete('/eliminar', async (req, res) => {
  try {
    const { public_id } = req.body;
    await cloudinary.uploader.destroy(public_id);
    res.json({ mensaje: 'Imagen eliminada' });
  } catch (e) {
    res.status(500).json({ error: 'Error al eliminar imagen' });
  }
});

module.exports = router;