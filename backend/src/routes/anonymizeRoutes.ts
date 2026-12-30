// backend/src/routes/anonymizeRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  detectPII,
  applyAnonymization,
  revertAnonymization,
  listMappings,
  deleteMapping,
} from '../controllers/anonymizeController';

const router = Router();

router.post('/detect', authenticate, detectPII);
router.post('/apply', authenticate, applyAnonymization);
router.post('/revert', authenticate, revertAnonymization);
router.get('/mappings/:projectId', authenticate, listMappings);
router.delete('/mappings/:id', authenticate, deleteMapping);

export default router;
