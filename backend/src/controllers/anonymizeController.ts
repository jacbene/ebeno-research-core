// backend/src/controllers/anonymizeController.ts
import { Request, Response } from 'express';
import { db } from '../db/knex';
import { extractEntitiesFromText } from '../services/entityExtractor';

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

interface DetectedEntity {
  type: string;
  value: string;
  start: number;
  end: number;
}

// ============================================================
// POST /api/anonymize/detect
// Detecte les PII dans un texte brut (retourne positions)
// ============================================================
export const detectPII = async (req: Request, res: Response) => {
  try {
    const { text } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Champ "text" requis' });
    }
    if (text.length > 500000) {
      return res.status(400).json({ error: 'Texte trop long (max 500000 caracteres)' });
    }

    const grouped = extractEntitiesFromText(text);
    const found: DetectedEntity[] = [];

    for (const [type, values] of Object.entries(grouped)) {
      for (const value of values as string[]) {
        if (!value) continue;
        let idx = 0;
        while (true) {
          const pos = text.indexOf(value, idx);
          if (pos === -1) break;
          found.push({ type, value, start: pos, end: pos + value.length });
          idx = pos + value.length;
        }
      }
    }

    found.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
    const deduped: DetectedEntity[] = [];
    for (const e of found) {
      const last = deduped[deduped.length - 1];
      if (last && e.start < last.end) {
        if (e.end - e.start > last.end - last.start) deduped[deduped.length - 1] = e;
      } else {
        deduped.push(e);
      }
    }

    return res.json({ success: true, entities: deduped });
  } catch (err: any) {
    console.error('[anonymize/detect]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// POST /api/anonymize/apply
// Applique les remplacements + sauvegarde mappings + texte anonymise
// ============================================================
export const applyAnonymization = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { documentType, documentId, replacements } = req.body || {};

    if (!['field_note', 'transcription'].includes(documentType)) {
      return res.status(400).json({ error: 'documentType invalide (field_note | transcription)' });
    }
    if (!documentId) return res.status(400).json({ error: 'documentId requis' });
    if (!Array.isArray(replacements) || replacements.length === 0) {
      return res.status(400).json({ error: 'replacements requis (non vide)' });
    }

    let doc: any = null;
    let text: string | null = null;
    let projectId: string | null = null;

    if (documentType === 'field_note') {
      doc = await db('field_notes').where({ id: documentId }).first();
      if (doc) { text = doc.content || null; projectId = doc.project_id || null; }
    } else {
      doc = await db('transcriptions').where({ id: documentId }).first();
      if (doc) { text = doc.transcriptText || null; projectId = doc.projectId || null; }
    }

    if (!doc) return res.status(404).json({ error: 'Document introuvable' });
    if (!projectId) return res.status(400).json({ error: 'Projet du document introuvable' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }
    if (!text || text.length === 0) {
      return res.status(400).json({ error: 'Document sans texte' });
    }

    const ops: Array<{ start: number; end: number; placeholder: string; entityValue: string; entityType: string }> = [];

    for (const r of replacements) {
      const { start, end, placeholder, entityValue, entityType } = r;
      if (
        typeof start !== 'number' || typeof end !== 'number'
        || start < 0 || end > text.length || start >= end
      ) {
        return res.status(400).json({ error: 'Position invalide' });
      }
      const slice = text.slice(start, end);
      if (entityValue && slice !== entityValue) {
        return res.status(409).json({ error: 'Le texte a change depuis la detection. Relancez la detection.' });
      }
      ops.push({
        start, end,
        placeholder: String(placeholder || '').trim() || '[ANON]',
        entityValue: slice,
        entityType: String(entityType || 'Unknown'),
      });
    }

    ops.sort((a, b) => b.start - a.start);

    const finalOps: Array<{ start: number; end: number; placeholder: string; entityValue: string; entityType: string; reused: boolean }> = [];
    for (const op of ops) {
      const existing = await db('pii_mappings')
        .where({ project_id: projectId, entity_value: op.entityValue })
        .first();
      if (existing) {
        finalOps.push({ ...op, placeholder: existing.placeholder, reused: true });
      } else {
        finalOps.push({ ...op, reused: false });
      }
    }

    let anonymized = text;
    for (const op of finalOps) {
      anonymized = anonymized.slice(0, op.start) + op.placeholder + anonymized.slice(op.end);
    }

    const created: Array<{ placeholder: string; entityValue: string; entityType: string }> = [];
    for (const op of finalOps) {
      if (op.reused) continue;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      try {
        await db('pii_mappings').insert({
          id,
          project_id: projectId,
          placeholder: op.placeholder,
          entity_value: op.entityValue,
          entity_type: op.entityType,
          created_by: userId || null,
        });
        created.push({ placeholder: op.placeholder, entityValue: op.entityValue, entityType: op.entityType });
      } catch (e: any) {
        if (String(e?.message || '').includes('unique')) {
          return res.status(409).json({ error: `Placeholder "${op.placeholder}" deja utilise dans ce projet pour une autre valeur` });
        }
        throw e;
      }
    }

    if (documentType === 'field_note') {
      await db('field_notes').where({ id: documentId }).update({
        anonymized_text: anonymized,
        is_anonymized: true,
        anonymized_at: new Date().toISOString(),
      });
    } else {
      await db('transcriptions').where({ id: documentId }).update({
        anonymized_text: anonymized,
        is_anonymized: true,
        anonymized_at: new Date().toISOString(),
      });
    }

    return res.json({
      success: true,
      anonymizedText: anonymized,
      mappings: created,
      reused: finalOps.filter((o) => o.reused).length,
    });
  } catch (err: any) {
    console.error('[anonymize/apply]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// POST /api/anonymize/revert
// Annule l'anonymisation (retour au texte original)
// ============================================================
export const revertAnonymization = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { documentType, documentId } = req.body || {};

    if (!['field_note', 'transcription'].includes(documentType)) {
      return res.status(400).json({ error: 'documentType invalide' });
    }
    if (!documentId) return res.status(400).json({ error: 'documentId requis' });

    let doc: any = null;
    let projectId: string | null = null;
    if (documentType === 'field_note') {
      doc = await db('field_notes').where({ id: documentId }).first();
      projectId = doc?.project_id || null;
    } else {
      doc = await db('transcriptions').where({ id: documentId }).first();
      projectId = doc?.projectId || null;
    }
    if (!doc) return res.status(404).json({ error: 'Document introuvable' });
    if (!projectId) return res.status(400).json({ error: 'Projet introuvable' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const tbl = documentType === 'field_note' ? 'field_notes' : 'transcriptions';
    await db(tbl).where({ id: documentId }).update({
      anonymized_text: null,
      is_anonymized: false,
      anonymized_at: null,
    });

    return res.json({ success: true });
  } catch (err: any) {
    console.error('[anonymize/revert]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// GET /api/anonymize/mappings/:projectId
// ============================================================
export const listMappings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ error: 'projectId requis' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const rows = await db('pii_mappings')
      .where({ project_id: projectId })
      .orderBy('created_at', 'desc');

    return res.json({ success: true, mappings: rows });
  } catch (err: any) {
    console.error('[anonymize/listMappings]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// DELETE /api/anonymize/mappings/:id
// ============================================================
export const deleteMapping = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'id requis' });

    const mapping = await db('pii_mappings').where({ id }).first();
    if (!mapping) return res.status(404).json({ error: 'Mapping introuvable' });
    if (!await canAccessProject(mapping.project_id, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    await db('pii_mappings').where({ id }).delete();
    return res.json({ success: true });
  } catch (err: any) {
    console.error('[anonymize/deleteMapping]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};
