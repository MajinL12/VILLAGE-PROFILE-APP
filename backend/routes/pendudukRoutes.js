import express from 'express';
import { 
  getPenduduk, 
  createPenduduk, 
  bulkCreatePenduduk, 
  updatePenduduk, 
  deletePenduduk 
} from '../controllers/pendudukController.js';

const router = express.Router();

router.get('/', getPenduduk);
router.post('/', createPenduduk);
router.post('/bulk', bulkCreatePenduduk); // Endpoint untuk Import Excel / Bulk Insert
router.put('/:id', updatePenduduk);     // Endpoint untuk Edit data warga
router.delete('/:id', deletePenduduk);  // Endpoint untuk Hapus data warga

export default router;