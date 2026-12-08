// backend/src/services/refiQdaService.ts
/**
 * Génère un export au format REFI-QDA (.qdpx)
 *
 * Structure du .qdpx :
 *   - project.qde (XML conforme REFI-QDA 1.0)
 *   - Sources/*.txt (textes des transcriptions/fichiers)
 *
 * Référence : https://www.qdasoftware.org/
 */

import AdmZip from 'adm-zip';
import { randomUUID } from 'crypto';
import { db } from '../db/knex';
import { logger } from '../utils/logger';

// ═══════════════════════════════════════════════════════════
// Helpers XML
// ═══════════════════════════════════════════════════════════

function escapeXml(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripUndefinedColors(color: string | null | undefined): string {
  // REFI-QDA attend du format #RRGGBB
  if (!color) return '#808080';
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) return color;
  if (/^#[0-9A-Fa-f]{3}$/.test(color)) {
    // Expand #RGB -> #RRGGBB
    return '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
  }
  return '#808080';
}

// ═══════════════════════════════════════════════════════════
// Types internes
// ═══════════════════════════════════════════════════════════

interface CodeRow {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  parentId: string | null;
}

interface SourceRow {
  type: 'transcription' | 'file';
  id: string;
  name: string;
  text: string;
  guid: string;
  fileName: string; // chemin dans le ZIP
}

interface SegmentRow {
  code_name: string;
  document_id: string;
  document_type: string;
  start_offset: number;
  end_offset: number;
}

// ═══════════════════════════════════════════════════════════
// Génération principale
// ═══════════════════════════════════════════════════════════

export async function generateRefiQda(projectId: string): Promise<Buffer> {
  const project = await db('projects').where({ id: projectId }).first();
  if (!project) throw new Error('Projet introuvable');

  logger.info(`[refi-qda] Génération pour projet ${projectId}`);

  // ─── 1. Charger les codes ───
  const codes: CodeRow[] = await db('codes')
    .where({ projectId })
    .select('id', 'name', 'description', 'color', 'parentId')
    .orderBy('createdAt', 'asc');

  // ─── 2. Charger les sources (transcriptions + fichiers) ───
  const sources: SourceRow[] = [];

  // Transcriptions
  try {
    const transcriptions = await db('transcriptions')
      .where({ projectId })
      .whereNull('deletedAt')
      .whereNotNull('transcriptText')
      .select('id', 'title', 'fileName', 'transcriptText');

    for (const t of transcriptions) {
      const text = (t.transcriptText || '').trim();
      if (text.length < 10) continue;
      sources.push({
        type: 'transcription',
        id: t.id,
        name: t.title || t.fileName || 'Transcription',
        text,
        guid: randomUUID(),
        fileName: `Sources/transcription-${t.id}.txt`,
      });
    }
  } catch (err: any) {
    logger.warn(`[refi-qda] Erreur transcriptions : ${err.message}`);
  }

  // Fichiers (avec texte extrait)
  try {
    const files = await db('project_files')
      .where({ projectId })
      .whereNull('deletedAt')
      .whereNotNull('extractedText')
      .select('id', 'fileName', 'extractedText');

    for (const f of files) {
      const text = (f.extractedText || '').trim();
      if (text.length < 10) continue;
      sources.push({
        type: 'file',
        id: f.id,
        name: f.fileName || 'Document',
        text,
        guid: randomUUID(),
        fileName: `Sources/file-${f.id}.txt`,
      });
    }
  } catch (err: any) {
    logger.warn(`[refi-qda] Erreur fichiers : ${err.message}`);
  }

  // ─── 3. Charger les segments codés ───
  const segments: SegmentRow[] = await db('coded_segments')
    .whereIn('document_id', sources.map(s => s.id))
    .select('code_name', 'document_id', 'document_type', 'start_offset', 'end_offset');

  // ─── 4. Mapping code_name -> code_id (via la table codes) ───
  const codeNameToId = new Map<string, string>();
  for (const c of codes) codeNameToId.set(c.name, c.id);

  // Mapping document_id -> source
  const sourceByDocId = new Map<string, SourceRow>();
  for (const s of sources) sourceByDocId.set(s.id, s);

  // ─── 5. Construire le XML ───
  const xml: string[] = [];
  xml.push('<?xml version="1.0" encoding="UTF-8"?>');
  xml.push(
    `<Project xmlns="urn:QDA-XML:project:1.0" ` +
    `xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ` +
    `xsi:schemaLocation="urn:QDA-XML:project:1.0 http://schema.qdasoftware.org/versions/Project/v1.0/Project.xsd" ` +
    `name="${escapeXml(project.title || 'Projet Ebeno Research Platform')}" ` +
    `origin="Ebeno Research Platform">`,
  );

  // CodeBook
  xml.push('  <CodeBook>');
  xml.push('    <Codes>');
  for (const c of codes) {
    xml.push(
      `      <Code guid="${escapeXml(c.id)}" name="${escapeXml(c.name)}" ` +
      `isCodable="true" color="${stripUndefinedColors(c.color)}">` +
      (c.description ? `<Description>${escapeXml(c.description)}</Description>` : '') +
      `</Code>`,
    );
  }
  xml.push('    </Codes>');
  xml.push('  </CodeBook>');

  // Sources
  xml.push('  <Sources>');
  for (const s of sources) {
    xml.push(
      `    <TextSource guid="${s.guid}" name="${escapeXml(s.name)}" ` +
      `plainTextPath="${escapeXml(s.fileName)}"/>`,
    );
  }
  xml.push('  </Sources>');

  // Coding (segments regroupés par code)
  const segmentsByCode = new Map<string, SegmentRow[]>();
  for (const seg of segments) {
    const codeId = codeNameToId.get(seg.code_name);
    if (!codeId) continue; // code supprimé, on ignore
    if (!segmentsByCode.has(codeId)) segmentsByCode.set(codeId, []);
    segmentsByCode.get(codeId)!.push(seg);
  }

  xml.push('  <Coding>');
  for (const [codeId, segs] of segmentsByCode.entries()) {
    const code = codes.find(c => c.id === codeId);
    if (!code) continue;

    xml.push(
      `    <Code guid="${escapeXml(code.id)}" name="${escapeXml(code.name)}" ` +
      `isCodable="true" color="${stripUndefinedColors(code.color)}">`,
    );

    for (const seg of segs) {
      const source = sourceByDocId.get(seg.document_id);
      if (!source) continue; // source supprimée

      xml.push(
        `      <Selection startPosition="${seg.start_offset}" endPosition="${seg.end_offset}">`,
      );
      xml.push(`        <TextSource guid="${source.guid}"/>`);
      xml.push(`      </Selection>`);
    }

    xml.push('    </Code>');
  }
  xml.push('  </Coding>');

  xml.push('</Project>');

  const xmlString = xml.join('\n');

  // ─── 6. Construire le ZIP ───
  const zip = new AdmZip();
  zip.addFile('project.qde', Buffer.from(xmlString, 'utf8'));

  for (const s of sources) {
    zip.addFile(s.fileName, Buffer.from(s.text, 'utf8'));
  }

  const buffer = zip.toBuffer();

  logger.info(
    `✅ [refi-qda] Projet ${projectId} : ${codes.length} codes, ` +
    `${sources.length} sources, ${segments.length} segments (${buffer.length} bytes)`,
  );

  return buffer;
}
