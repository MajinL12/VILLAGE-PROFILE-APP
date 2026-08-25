const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getProfil, updateProfil } = require('../controllers/profilController');

// Gunakan memoryStorage agar file tertangkap sebagai buffer di service Anda
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', getProfil);
// Tambahkan upload.any() di sini agar req.files dapat membaca foto perangkat desa
router.put('/', upload.any(), updateProfil);

module.exports = router;