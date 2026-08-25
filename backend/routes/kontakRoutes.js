// src/routes/kontakRoutes.js
import express from 'express';
import { getKontak, createKontak, updateKontak, deleteKontak } from '../controllers/kontakController.js';
const router = express.Router();

router.get('/', getKontak);
router.post('/', createKontak);
router.put('/:id', updateKontak);
router.delete('/:id', deleteKontak);

export default router;