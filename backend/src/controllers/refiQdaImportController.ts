// backend/src/controllers/refiQdaImportController.ts
import { Request, Response } from 'express';
import multer from 'multer';
import { db } from '../db/knex';
import { logger } from '../utils/logger';
import { importRefiQda } from '../services/refiQdaImportService';

// ✅ Multer en mémoire (pas de disque, on lit directement le Buffer)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB max
});

export const importQdpx = [
  upload.single('file'),
  async (req: Request, res: Response) => {
    try {
      const { projectId } = req.params;
      const userId = (req as any).user?.id;
      if (!userId) return res.status(401).json({ error: 'Non authentifié' });

      const file = (req as any).file;
      if (!file) return res.status(400).json({ error: 'Fichier .qdpx requis (champ "file")' });

      // Vérifier l'accès au projet
      const isMember = await db('project_members').where({ projectId, userId }).first();
      const isOwner = (await db('projects').where({ id: projectId }).first())?.userId === userId;
      if (!isMember && !isOwner) return res.status(403).json({ error: 'Accès non autorisé' });

      const result = await importRefiQda(projectId, userId, file.buffer);
      
      return res.json({
        success: true,
        message: 'Import REFI-QDA terminé',
        ...result,
      });
    } catch (error: any) {
      logger.error(`[refi-qda-import] Erreur : ${error.message}`);
      return res.status(500).json({ error: error.message || 'Erreur import REFI-QDA' });
    }
  },
];
