// backend/src/controllers/glossaryController.ts
import { Request, Response } from 'express';
import { db } from '../db/knex';

const VALID_TYPES = ['Person', 'Place', 'Language', 'Organization', 'Term'];
const VALID_LANGS = ['fr', 'en', 'es', 'pt', 'ar'];
const MAX_BULK_ENTRIES = 500;

const canAccessProject = async (projectId: string, userId: string) =>
  !!await db('project_members').where({ projectId, userId }).first();

const normalizeAliases = (aliases: any): string[] | null => {
  if (!Array.isArray(aliases)) return null;
  const cleaned = aliases
    .map((a) => String(a || '').trim())
    .filter((a) => a.length > 0);
  return cleaned.length > 0 ? cleaned : null;
};

const serializeAliases = (aliases: any): string | null => {
  const arr = normalizeAliases(aliases);
  return arr ? JSON.stringify(arr) : null;
};

// ============================================================
// GET /api/glossary/:projectId
// ============================================================
export const listGlossary = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ error: 'projectId requis' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const entries = await db('project_glossary')
      .where({ project_id: projectId })
      .orderBy('entity_type', 'asc')
      .orderBy('entity_value', 'asc');

    return res.json({ success: true, entries });
  } catch (err: any) {
    console.error('[glossary/list]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// POST /api/glossary/:projectId
// ============================================================
export const createGlossaryEntry = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ error: 'projectId requis' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const { entity_value, entity_type, language, aliases } = req.body || {};
    const value = String(entity_value || '').trim();
    const type = String(entity_type || '').trim();

    if (!value) return res.status(400).json({ error: 'entity_value requis' });
    if (value.length > 500) return res.status(400).json({ error: 'entity_value trop long (max 500)' });
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: `entity_type invalide (${VALID_TYPES.join(', ')})` });
    }

    let lang: string | null = null;
    if (language != null && language !== '') {
      const l = String(language).toLowerCase();
      if (!VALID_LANGS.includes(l)) {
        return res.status(400).json({ error: `language invalide (${VALID_LANGS.join(', ')})` });
      }
      lang = l;
    }

    // Check case-insensitive uniqueness
    const existing = await db('project_glossary')
      .where({ project_id: projectId, entity_type: type })
      .whereRaw('LOWER(entity_value) = ?', [value.toLowerCase()])
      .first();
    if (existing) {
      return res.status(409).json({ error: 'Entree deja existante pour cette valeur et ce type' });
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    await db('project_glossary').insert({
      id,
      project_id: projectId,
      entity_value: value,
      entity_type: type,
      language: lang,
      aliases: serializeAliases(aliases),
      created_by: userId || null,
    });

    const entry = await db('project_glossary').where({ id }).first();
    return res.status(201).json({ success: true, entry });
  } catch (err: any) {
    console.error('[glossary/create]', err);
    if (String(err?.message || '').includes('unique')) {
      return res.status(409).json({ error: 'Entree deja existante' });
    }
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// PATCH /api/glossary/:id
// ============================================================
export const updateGlossaryEntry = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'id requis' });

    const entry = await db('project_glossary').where({ id }).first();
    if (!entry) return res.status(404).json({ error: 'Entree introuvable' });
    if (!await canAccessProject(entry.project_id, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const patch: Record<string, any> = { updated_at: new Date().toISOString() };

    if (req.body.entity_value !== undefined) {
      const v = String(req.body.entity_value || '').trim();
      if (!v) return res.status(400).json({ error: 'entity_value ne peut etre vide' });
      if (v.length > 500) return res.status(400).json({ error: 'entity_value trop long' });
      patch.entity_value = v;
    }
    if (req.body.entity_type !== undefined) {
      const t = String(req.body.entity_type || '').trim();
      if (!VALID_TYPES.includes(t)) return res.status(400).json({ error: 'entity_type invalide' });
      patch.entity_type = t;
    }
    if (req.body.language !== undefined) {
      if (req.body.language === null || req.body.language === '') {
        patch.language = null;
      } else {
        const l = String(req.body.language).toLowerCase();
        if (!VALID_LANGS.includes(l)) return res.status(400).json({ error: 'language invalide' });
        patch.language = l;
      }
    }
    if (req.body.aliases !== undefined) {
      patch.aliases = serializeAliases(req.body.aliases);
    }

    await db('project_glossary').where({ id }).update(patch);
    const updated = await db('project_glossary').where({ id }).first();
    return res.json({ success: true, entry: updated });
  } catch (err: any) {
    console.error('[glossary/update]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// DELETE /api/glossary/:id
// ============================================================
export const deleteGlossaryEntry = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'id requis' });

    const entry = await db('project_glossary').where({ id }).first();
    if (!entry) return res.status(404).json({ error: 'Entree introuvable' });
    if (!await canAccessProject(entry.project_id, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    await db('project_glossary').where({ id }).delete();
    return res.json({ success: true });
  } catch (err: any) {
    console.error('[glossary/delete]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};

// ============================================================
// POST /api/glossary/:projectId/bulk
// Body: { entries: [{ entity_value, entity_type, language?, aliases? }] }
// ============================================================
export const bulkImportGlossary = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    const { projectId } = req.params;
    if (!projectId) return res.status(400).json({ error: 'projectId requis' });
    if (!await canAccessProject(projectId, userId)) {
      return res.status(403).json({ error: 'Acces non autorise' });
    }

    const entries = req.body?.entries;
    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ error: 'entries requis (tableau non vide)' });
    }
    if (entries.length > MAX_BULK_ENTRIES) {
      return res.status(400).json({ error: `Trop d'entrees (max ${MAX_BULK_ENTRIES})` });
    }

    let inserted = 0;
    const skipped: Array<{ value: string; type: string; reason: string }> = [];
    const seen = new Set<string>();

    for (const e of entries) {
      const value = String(e?.entity_value || '').trim();
      const type = String(e?.entity_type || '').trim();
      if (!value || !VALID_TYPES.includes(type)) {
        skipped.push({ value, type, reason: 'validation' });
        continue;
      }
      const key = type + '::' + value.toLowerCase();
      if (seen.has(key)) {
        skipped.push({ value, type, reason: 'doublon dans le lot' });
        continue;
      }
      seen.add(key);

      const existing = await db('project_glossary')
        .where({ project_id: projectId, entity_type: type })
        .whereRaw('LOWER(entity_value) = ?', [value.toLowerCase()])
        .first();
      if (existing) {
        skipped.push({ value, type, reason: 'deja existant' });
        continue;
      }

      let lang: string | null = null;
      if (e.language != null && e.language !== '') {
        const l = String(e.language).toLowerCase();
        if (VALID_LANGS.includes(l)) lang = l;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      await db('project_glossary').insert({
        id,
        project_id: projectId,
        entity_value: value,
        entity_type: type,
        language: lang,
        aliases: serializeAliases(e.aliases),
        created_by: userId || null,
      });
      inserted++;
    }

    return res.json({
      success: true,
      inserted,
      skipped,
      total_received: entries.length,
    });
  } catch (err: any) {
    console.error('[glossary/bulk]', err);
    return res.status(500).json({ error: err?.message || 'Erreur serveur' });
  }
};
