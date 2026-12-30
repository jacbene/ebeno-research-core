// frontend/src/components/GlossaryPanel.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { GlossaryEntryModal } from './GlossaryEntryModal';

interface GlossaryEntry {
  id: string;
  project_id: string;
  entity_value: string;
  entity_type: string;
  language: string | null;
  aliases: string[] | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

interface Props {
  projectId: string;
}

const TYPE_ORDER = ['Person', 'Place', 'Language', 'Organization', 'Term'];

const TYPE_LABELS: Record<string, string> = {
  Person: 'Personnes',
  Place: 'Lieux',
  Language: 'Langues',
  Organization: 'Organisations',
  Term: 'Termes',
};

const TYPE_COLORS: Record<string, string> = {
  Person: '#EF4444',
  Place: '#3B82F6',
  Language: '#10B981',
  Organization: '#8B5CF6',
  Term: '#F59E0B',
};

export const GlossaryPanel: React.FC<Props> = ({ projectId }) => {
  const [entries, setEntries] = useState<GlossaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<GlossaryEntry | null>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ inserted: number; skipped: number } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/glossary/' + projectId);
      setEntries(res.data?.entries || []);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (entry: GlossaryEntry) => {
    if (!window.confirm('Supprimer "' + entry.entity_value + '" du glossaire ?')) return;
    try {
      await api.delete('/glossary/' + entry.id);
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erreur suppression');
    }
  };

  const handleEdit = (entry: GlossaryEntry) => {
    setEditingEntry(entry);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingEntry(null);
    setModalOpen(true);
  };

  const handleModalSaved = async () => {
    setModalOpen(false);
    setEditingEntry(null);
    await load();
  };

  const handleImportCSV = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    setError(null);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length === 0) {
        setError('Fichier CSV vide');
        return;
      }
      const firstLine = lines[0].toLowerCase();
      const startIdx = firstLine.includes('entity_value') ? 1 : 0;
      const parsed: Array<{ entity_value: string; entity_type: string; language?: string; aliases?: string[] }> = [];
      for (let i = startIdx; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        if (cols.length < 2) continue;
        const value = cols[0];
        const type = cols[1];
        const lang = cols[2] || '';
        const aliasesStr = cols[3] || '';
        const aliases = aliasesStr ? aliasesStr.split('|').map((a) => a.trim()).filter(Boolean) : undefined;
        parsed.push({
          entity_value: value,
          entity_type: type,
          language: lang || undefined,
          aliases,
        });
      }
      if (parsed.length === 0) {
        setError('Aucune ligne valide dans le CSV');
        return;
      }
      const res = await api.post('/glossary/' + projectId + '/bulk', { entries: parsed });
      const skippedArr = res.data?.skipped || [];
      setImportResult({ inserted: res.data?.inserted || 0, skipped: skippedArr.length });
      await load();
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Erreur import CSV');
    } finally {
      setImporting(false);
      input.value = '';
    }
  };

  const grouped: Record<string, GlossaryEntry[]> = {};
  for (const e of entries) {
    if (!grouped[e.entity_type]) grouped[e.entity_type] = [];
    grouped[e.entity_type].push(e);
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          onClick={handleAdd}
          style={{ padding: '8px 14px', borderRadius: 6, border: 'none', background: '#2563EB', color: 'white', fontWeight: 700, cursor: 'pointer' }}
        >
          + Ajouter
        </button>
        <label
          style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #D1D5DB', background: 'white', fontWeight: 600, cursor: importing ? 'wait' : 'pointer', fontSize: 13, display: 'inline-block' }}
        >
          {importing ? 'Import...' : 'Importer CSV'}
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleImportCSV}
            style={{ display: 'none' }}
            disabled={importing}
          />
        </label>
        <span style={{ fontSize: 13, color: '#6B7280' }}>
          {entries.length} entrée(s)
        </span>
      </div>

      {importResult && (
        <div style={{ padding: 10, marginBottom: 12, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 6, fontSize: 13, color: '#166534' }}>
          Import terminé : {importResult.inserted} ajoutée(s){importResult.skipped > 0 ? ' (' + importResult.skipped + ' ignorée(s))' : ''}.
        </div>
      )}

      {error && (
        <div style={{ padding: 10, marginBottom: 12, background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 6, fontSize: 13, color: '#B91C1C' }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ padding: 20, textAlign: 'center', color: '#6B7280' }}>Chargement...</div>
      ) : entries.length === 0 ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6B7280', border: '2px dashed #D1D5DB', borderRadius: 8 }}>
          <p style={{ margin: 0, fontWeight: 600 }}>Aucune entrée dans le glossaire.</p>
          <p style={{ margin: '4px 0 0', fontSize: 13 }}>
            Ajoutez des noms locaux, lieux, langues ou termes pour améliorer la transcription et la détection PII.
          </p>
        </div>
      ) : (
        <div>
          {TYPE_ORDER.map((type) => {
            const items = grouped[type];
            if (!items || items.length === 0) return null;
            return (
              <div key={type} style={{ marginBottom: 24 }}>
                <h4 style={{ margin: '0 0 8px', fontSize: 15, color: '#374151' }}>
                  {TYPE_LABELS[type] || type} ({items.length})
                </h4>
                <div style={{ display: 'grid', gap: 6 }}>
                  {items.map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 12px',
                        border: '1px solid #E5E7EB',
                        borderRadius: 8,
                        background: 'white',
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: TYPE_COLORS[type] || '#9CA3AF',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, color: '#172033' }}>{entry.entity_value}</div>
                        {entry.aliases && entry.aliases.length > 0 && (
                          <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>
                            Alias : {entry.aliases.join(', ')}
                          </div>
                        )}
                        {entry.language && (
                          <div style={{ fontSize: 11, color: '#6B7280' }}>
                            Langue : {entry.language.toUpperCase()}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEdit(entry)}
                        style={{ padding: '4px 8px', borderRadius: 4, border: '1px solid #D1D5DB', background: 'white', cursor: 'pointer', fontSize: 12 }}
                      >
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry)}
                        style={{ padding: '4px 8px', borderRadius: 4, border: 'none', background: 'transparent', color: '#B91C1C', cursor: 'pointer', fontSize: 12 }}
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GlossaryEntryModal
        open={modalOpen}
        entry={editingEntry}
        projectId={projectId}
        onClose={() => { setModalOpen(false); setEditingEntry(null); }}
        onSaved={handleModalSaved}
      />
    </div>
  );
};

export default GlossaryPanel;
