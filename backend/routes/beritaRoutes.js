import express from 'express';
import {
  getBerita,
  addBerita,
  editBerita,
  removeBerita
} from '../controllers/beritaController.js';

const router = express.Router();

router.get('/', getBerita);
router.post('/', addBerita);
router.put('/:id', editBerita);
router.delete('/:id', removeBerita);

export default router;