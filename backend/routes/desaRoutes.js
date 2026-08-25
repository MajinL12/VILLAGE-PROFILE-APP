// routes/desaRoutes.js
const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// ==========================================
// 1. ENDPOINT LAYANAN KONTAK DARURAT
// ==========================================
router.get('/kontak', async (req, res, next) => {
  try {
    const kontak = await prisma.kontak.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(kontak);
  } catch (err) { next(err); }
});

router.post('/kontak', async (req, res, next) => {
  try {
    const { nama, jabatan, noHp } = req.body;
    const newKontak = await prisma.kontak.create({ data: { nama, jabatan, noHp } });
    res.status(201).json(newKontak);
  } catch (err) { next(err); }
});

router.put('/kontak/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nama, jabatan, noHp } = req.body;
    const updated = await prisma.kontak.update({ where: { id }, data: { nama, jabatan, noHp } });
    res.json(updated);
  } catch (err) { next(err); }
});

router.delete('/kontak/:id', async (req, res, next) => {
  try {
    await prisma.kontak.delete({ where: { id: req.params.id } });
    res.json({ message: "Kontak berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 2. ENDPOINT BLANKO DOKUMEN / SURAT
// ==========================================
router.get('/dokumen', async (req, res, next) => {
  try {
    const dokumen = await prisma.document.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(dokumen);
  } catch (err) { next(err); }
});

router.post('/dokumen', async (req, res, next) => {
  try {
    const { title, fileUrl, category } = req.body;
    const newDoc = await prisma.document.create({ data: { title, fileUrl, category } });
    res.status(201).json(newDoc);
  } catch (err) { next(err); }
});

router.put('/dokumen/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, fileUrl, category } = req.body;
    const updated = await prisma.document.update({ where: { id }, data: { title, fileUrl, category } });
    res.json(updated);
  } catch (err) { next(err); }
});

router.delete('/dokumen/:id', async (req, res, next) => {
  try {
    await prisma.document.delete({ where: { id: req.params.id } });
    res.json({ message: "Dokumen berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 3. ENDPOINT BERITA & KEGIATAN (POST)
// ==========================================
router.get('/berita', async (req, res, next) => {
  try {
    const posts = await prisma.post.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(posts);
  } catch (err) { next(err); }
});

router.post('/berita', async (req, res, next) => {
  try {
    const { title, content, category, imageUrl } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newPost = await prisma.post.create({
      data: { title, slug, content, category, imageUrl }
    });
    res.status(201).json(newPost);
  } catch (err) { next(err); }
});

router.put('/berita/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, category, imageUrl } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const updated = await prisma.post.update({
      where: { id },
      data: { title, slug, content, category, imageUrl }
    });
    res.json(updated);
  } catch (err) { next(err); }
});

router.delete('/berita/:id', async (req, res, next) => {
  try {
    await prisma.post.delete({ where: { id: req.params.id } });
    res.json({ message: "Berita berhasil dihapus" });
  } catch (err) { next(err); }
});

// ==========================================
// 4. ENDPOINT MASTER DATA PENDUDUK
// ==========================================
router.get('/penduduk', async (req, res, next) => {
  try {
    const penduduk = await prisma.penduduk.findMany({ include: { profil: true } });
    res.json(penduduk);
  } catch (err) { next(err); }
});

router.post('/penduduk', async (req, res, next) => {
  try {
    const { nik, noKk, nama, jk, usia, pekerjaan } = req.body;
    const newPenduduk = await prisma.penduduk.create({
      data: { nik, noKk, nama, jk, usia: parseInt(usia), pekerjaan }
    });
    res.status(201).json(newPenduduk);
  } catch (err) { next(err); }
});

module.exports = router;