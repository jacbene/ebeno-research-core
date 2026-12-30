// backend/src/services/refiQdaImportService.ts
import AdmZip from 'adm-zip';
import { XMLParser } from 'fast-xml-parser';
import { db } from '../db/knex';
import { logger } from '../utils/logger';

// Helpers pour forcer les tableaux (fast-xml-parser retourne un objet si 1 seul enfant)
const toArray = <T>(val: T | T[] | undefined | null): T[] => {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
};

export async function importRefiQda(
  projectId: string,
  userId: string,
  fileBuffer: Buffer
): Promise<{ importedCodes: number; importedSources: number; importedSegments: number }> {
  
  const zip = new AdmZip(fileBuffer);
  const qdeEntry = zip.getEntry('project.qde');
  if (!qdeEntry) throw new Error('Fichier project.qde introuvable dans le .qdpx');

  const xmlData = zip.readAsText(qdeEntry);
  const parser = new XMLParser({ 
    ignoreAttributes: false, 
    attributeNamePrefix: '@_' 
  });
  const result = parser.parse(xmlData);

  const project = result.Project;
  if (!project) throw new Error('Structure XML invalide : balise <Project> manquante');

  // 1. Extraction des Codes
  const codesList = toArray(project.CodeBook?.Codes?.Code);
  
  // 2. Extraction des Sources
  const sourcesList = toArray(project.Sources?.TextSource);

  // 3. Extraction des Segments Codés
  const codingList = toArray(project.Coding?.Code);

  let importedCodes = 0;
  let importedSources = 0;
  let importedSegments = 0;

  logger.info(`[refi-qda-import] Début import pour projet ${projectId} (${codesList.length} codes, ${sourcesList.length} sources, ${codingList.length} groupes de codage)`);

  await db.transaction(async (trx) => {
    const guidToCodeName = new Map<string, string>();
    const guidToColor = new Map<string, string>();
    const guidToSourceId = new Map<string, string>();

    // ─── A. Importer les Codes ───
    for (const c of codesList) {
      const name = c['@_name'];
      const guid = c['@_guid'];
      const color = c['@_color'] || '#808080';
      const desc = c.Description || '';

      if (!name || !guid) continue;

      // Vérifier si le code existe déjà (par nom) dans le projet
      const existing = await trx('codes').where({ projectId, name }).first();
      
      if (!existing) {
        const newId = `code-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await trx('codes').insert({
          id: newId,
          projectId,
          userId,
          name,
          color,
          description: desc,
        });
        importedCodes++;
      }
      
      guidToCodeName.set(guid, name);
      guidToColor.set(name, color);
    }

    // ─── B. Importer les Sources (Transcriptions) ───
    for (const s of sourcesList) {
      const name = s['@_name'] || 'Source importée';
      const guid = s['@_guid'];
      const textPath = s['@_plainTextPath'];
      
      let text = '';
      if (textPath) {
        const entry = zip.getEntry(textPath);
        if (entry) text = zip.readAsText(entry);
      }
      if (!text || text.length < 10) continue;

      // Vérifier si la transcription existe déjà (par titre)
      const existingTr = await trx('transcriptions').where({ projectId, title: name }).first();
      
      if (!existingTr) {
        const newTrId = `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        await trx('transcriptions').insert({
          id: newTrId,
          projectId,
          userId,
          title: name,
          fileName: textPath || `${name}.txt`,
          status: 'COMPLETED',
          review_status: 'VALIDATED',
          transcriptText: text,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        guidToSourceId.set(guid, newTrId);
        importedSources++;
      } else {
        guidToSourceId.set(guid, existingTr.id);
      }
    }

    // ─── C. Importer les Segments Codés ───
    for (const c of codingList) {
      const codeGuid = c['@_guid'];
      const codeName = guidToCodeName.get(codeGuid);
      if (!codeName) continue;

      const selections = toArray(c.Selection);

      for (const sel of selections) {
        const start = parseInt(sel['@_startPosition'], 10);
        const end = parseInt(sel['@_endPosition'], 10);
        const sourceGuid = sel.TextSource?.['@_guid'];
        
        const sourceId = guidToSourceId.get(sourceGuid);
        if (!sourceId || isNaN(start) || isNaN(end)) continue;

        // Récupérer le texte source pour extraire le selected_text
        const tr = await trx('transcriptions').where({ id: sourceId }).first();
        let selectedText = '';
        if (tr && tr.transcriptText) {
          selectedText = tr.transcriptText.substring(start, end);
        }

        await trx('coded_segments').insert({
          id: `seg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          document_id: sourceId,
          document_type: 'transcription',
          user_id: userId,
          code_name: codeName,
          color: guidToColor.get(codeName) || '#808080',
          start_offset: start,
          end_offset: end,
          selected_text: selectedText,
          created_at: new Date(),
        });
        importedSegments++;
      }
    }
  });

  logger.info(`[refi-qda-import] Terminé : ${importedCodes} codes, ${importedSources} sources, ${importedSegments} segments`);
  return { importedCodes, importedSources, importedSegments };
}

