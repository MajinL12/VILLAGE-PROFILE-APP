// src/routes/dokumenRoutes.js
import express from 'express';
import { getDokumen, createDokumen, updateDokumen, deleteDokumen } from '../controllers/dokumenController.js';
const router = express.Router();

router.get('/', getDokumen);
router.post('/', createDokumen);
router.put('/:id', updateDokumen);
router.delete('/:id', deleteDokumen);

export default router;