import { Request, Response } from 'express';
//import { prisma } from '../lib/prisma';
import axios from 'axios';
import { db } from '../db/knex';

class IntegrationController {
  // Synchronisation avec Zotero
  async syncWithZotero(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { apiKey, libraryId, collectionId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      // Implémentation simplifiée - à adapter avec l'API Zotero
      return res.status(200).json({
        success: true,
        message: 'Synchronisation Zotero démarrée',
        data: { apiKey, libraryId, collectionId }
      });
    } catch (error: any) {
      console.error('Zotero sync error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la synchronisation Zotero',
        error: error.message
      });
    }
  }

  // Recherche Google Scholar
  async searchGoogleScholar(req: Request, res: Response) {
    try {
      const query = String(req.body.query || '').trim();
      const maxResults = Math.min(Math.max(Number(req.body.maxResults || 10), 1), 20);
      if (!query) return res.status(400).json({ success: false, message: 'Requête requise' });

      // 1. Semantic Scholar (API publique, sans clé)
      const ssUrl = `https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(query)}&limit=${maxResults}&fields=title,authors,year,externalIds,abstract,url,venue`;
      let response = await fetch(ssUrl, { headers: { Accept: 'application/json' } });

      if (!response.ok) {
        // 2. Fallback OpenAlex (API publique, sans clé)
        const oaUrl = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${maxResults}`;
        const fallbackRes = await fetch(oaUrl, { headers: { Accept: 'application/json' } });
        if (!fallbackRes.ok) {
          throw new Error(`Semantic Scholar HTTP ${response.status}, OpenAlex HTTP ${fallbackRes.status}`);
        }
        const fallbackData: any = await fallbackRes.json();
        const results = (fallbackData.results || []).map((work: any) => ({
          title: work.title,
          authors: (work.authorships || []).map((a: any) => a.author?.display_name).filter(Boolean),
          year: work.publication_year || null,
          url: work.doi ? `https://doi.org/${work.doi}` : work.id,
          snippet: '',
          scholarId: work.id,
          doi: work.doi ? work.doi.replace('https://doi.org/', '') : null,
          journal: work.primary_location?.source?.display_name || null,
        }));
        return res.status(200).json({
          success: true,
          data: results,
          warning: 'Résultats via OpenAlex (fallback). Vérifiez les références avant import.',
        });
      }

      const data: any = await response.json();
      const results = (data.data || []).map((paper: any) => ({
        title: paper.title,
        authors: (paper.authors || []).map((a: any) => a.name).filter(Boolean),
        year: paper.year || null,
        url: paper.url || (paper.externalIds?.DOI ? `https://doi.org/${paper.externalIds.DOI}` : undefined),
        snippet: paper.abstract || '',
        scholarId: paper.paperId,
        doi: paper.externalIds?.DOI || null,
        journal: paper.venue || null,
      }));

      return res.status(200).json({
        success: true,
        data: results,
        warning: 'Résultats via Semantic Scholar. Vérifiez les références avant import.',
      });
    } catch (error: any) {
      console.error('Academic search error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la recherche académique (services externes indisponibles)',
        error: error.message,
      });
    }
  }

  // Import depuis Google Scholar
  async importFromGoogleScholar(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { references, projectId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }
      if (!projectId) {
        return res.status(400).json({ success: false, message: 'Projet requis' });
      }
      const member = await db('project_members').where({ projectId, userId }).first();
      if (!member) return res.status(403).json({ success: false, message: 'Accès non autorisé' });

      const existing = await db('project_references').where({ project_id: projectId });
      const titles = new Set(existing.map(row => String(row.title).trim().toLowerCase()).filter(Boolean));
      const rows: any[] = [];
      for (const reference of Array.isArray(references) ? references : []) {
        const title = String(reference.title || '').trim();
        if (!title || titles.has(title.toLowerCase())) continue;
        const authors = Array.isArray(reference.authors) ? reference.authors.map(String).filter(Boolean) : [];
        rows.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
          project_id: projectId,
          user_id: userId,
          title,
          authors: JSON.stringify(authors.length ? authors : ['Auteur inconnu']),
          year: reference.year ? Number(reference.year) : null,
          reference_type: 'ARTICLE',
          journal: reference.journal || null,
          publisher: null,
          volume: null,
          issue: null,
          pages: null,
          abstract: reference.snippet || null,
          doi: reference.doi || null,
          isbn: null,
          url: reference.url || null,
          citation_key: reference.scholarId || null,
        });
        titles.add(title.toLowerCase());
      }
      if (rows.length) await db('project_references').insert(rows);
      return res.status(200).json({
        success: true,
        message: `${rows.length} référence(s) importée(s)`,
        data: rows
      });
    } catch (error: any) {
      console.error('Google Scholar import error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de l\'import depuis Google Scholar',
        error: error.message
      });
    }
  }

  // Profil ORCID
  async getOrcidProfile(req: Request, res: Response) {
    try {
      const orcidId = String(req.params.orcidId || req.query.orcidId || '').trim();

      if (!orcidId) {
        return res.status(400).json({
          success: false,
          message: 'ID ORCID requis'
        });
      }

      if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(orcidId)) {
        return res.status(400).json({ success: false, message: 'Format ORCID invalide' });
      }
      const response = await fetch(`https://pub.orcid.org/v3.0/${orcidId}/record`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`ORCID HTTP ${response.status}`);
      const record = await response.json() as any;
      const person = record.person || {};
      const names = person.name || {};
      const given = names['given-names']?.value || '';
      const family = names['family-name']?.value || '';
      const works = record.activitiesSummary?.works?.group || [];
      const workTitles = works.map((group: any) => {
        const work = group['work-summary']?.[0]?.title?.title?.value;
        return work ? String(work) : null;
      }).filter(Boolean).slice(0, 50);
      return res.status(200).json({
        success: true,
        data: {
          orcidId,
          name: [given, family].filter(Boolean).join(' ') || null,
          works: workTitles,
        },
      });
    } catch (error: any) {
      console.error('ORCID profile error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du profil ORCID',
        error: error.message
      });
    }
  }

  // Lier compte ORCID
  async linkOrcidAccount(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      const { orcidId } = req.body;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/i.test(String(orcidId || ''))) {
        return res.status(400).json({ success: false, message: 'Format ORCID invalide' });
      }
      await db('users').where({ id: userId }).update({ orcidId: String(orcidId).toUpperCase() });
      return res.status(200).json({
        success: true,
        message: 'Compte ORCID lié avec succès',
        data: { orcidId: String(orcidId).toUpperCase() }
      });
    } catch (error: any) {
      console.error('ORCID link error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la liaison du compte ORCID',
        error: error.message
      });
    }
  }

  // Configurations d'intégration
  async getIntegrationConfigs(req: Request, res: Response) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ success: false, message: 'Non authentifié' });
      }

      // Placeholder: no integration fields in User model

      return res.status(200).json({
        success: true,
        data: {
          zotero: { enabled: false },
          googleScholar: { enabled: true },
          orcid: { enabled: false, orcidId: null },
          settings: {}
        }
      });
    } catch (error: any) {
      console.error('Integration configs error:', error);
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des configurations',
        error: error.message
      });
    }
  }
}

export const integrationController = new IntegrationController();
export default integrationController;
