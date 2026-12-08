// backend/src/controllers/refiQdaController.ts
import { Request, Response } from 'express';
import { db } from '../db/knex';
import { logger } from '../utils/logger';
import { generateRefiQda } from '../services/refiQdaService';

export const exportRefiQda = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: 'Non authentifié' });

    // Vérifier l'accès
    const isMember = await db('project_members').where({ projectId, userId }).first();
    const isOwner = (await db('projects').where({ id: projectId }).first())?.userId === userId;
    if (!isMember && !isOwner) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    logger.info(`[refi-qda] Export demandé par ${userId} pour projet ${projectId}`);

    const buffer = await generateRefiQda(projectId);

    const safeTitle = (await db('projects').where({ id: projectId }).first())
      ?.title?.replace(/[^a-zA-Z0-9_-]/g, '_') || 'projet';

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeTitle}-ebeno.qdpx"`,
    );
    res.setHeader('Content-Length', buffer.length.toString());
    return res.send(buffer);
  } catch (error: any) {
    logger.error(`[refi-qda] Erreur : ${error.message}`);
    return res.status(500).json({ error: error.message || 'Erreur export REFI-QDA' });
  }
};
