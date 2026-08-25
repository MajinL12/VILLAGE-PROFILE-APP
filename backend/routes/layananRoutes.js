import express from 'express';
import {
  getLayanan,
  addKontak,
  editKontak,
  removeKontak,
  addDokumen,
  editDokumen,
  removeDokumen
} from '../controllers/layananController.js';

const router = express.Router();

// GET all data layanan
router.get('/', getLayanan);

// Routes Kontak Darurat
router.post('/kontak', addKontak);
router.put('/kontak/:id', editKontak);
router.delete('/kontak/:id', removeKontak);

// Routes Dokumen / Blanko Surat
router.post('/dokumen', addDokumen);
router.put('/dokumen/:id', editDokumen);
router.delete('/dokumen/:id', removeDokumen);

export default router;