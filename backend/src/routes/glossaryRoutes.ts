// backend/src/routes/glossaryRoutes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  listGlossary,
  createGlossaryEntry,
  updateGlossaryEntry,
  deleteGlossaryEntry,
  bulkImportGlossary,
} from '../controllers/glossaryController';

const router = Router();

router.get('/:projectId', authenticate, listGlossary);
router.post('/:projectId', authenticate, createGlossaryEntry);
router.post('/:projectId/bulk', authenticate, bulkImportGlossary);
router.patch('/:id', authenticate, updateGlossaryEntry);
router.delete('/:id', authenticate, deleteGlossaryEntry);

export default router;
