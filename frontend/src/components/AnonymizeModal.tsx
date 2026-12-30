// frontend/src/components/AnonymizeModal.tsx
import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Checkbox, TextField, IconButton, Box, Typography,
  Chip, CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { api } from '../services/api';

interface DetectedEntity {
  type: string;
  value: string;
  start: number;
  end: number;
}

interface ReplacementRow {
  entity: DetectedEntity;
  placeholder: string;
  enabled: boolean;
}

interface AnonymizeModalProps {
  open: boolean;
  text: string;
  onClose: () => void;
  onApplied: (anonymizedText: string) => void;
}

const TYPE_COLORS: Record<string, string> = {
  Person: '#EF4444',
  Place: '#3B82F6',
  Phone: '#F59E0B',
  Email: '#8B5CF6',
  Organization: '#10B981',
  Date: '#6B7280',
  Url: '#EC4899',
  Unknown: '#9CA3AF',
};

const TYPE_LABELS: Record<string, string> = {
  Person: 'Personne',
  Place: 'Lieu',
  Phone: 'Téléphone',
  Email: 'Email',
  Organization: 'Organisation',
  Date: 'Date',
  Url: 'URL',
  Unknown: 'Inconnu',
};

const PLACEHOLDER_PREFIXES: Record<string, string> = {
  Person: 'PARTICIPANT',
  Place: 'LIEU',
  Phone: 'TEL',
  Email: 'EMAIL',
  Organization: 'ORG',
  Date: 'DATE',
  Url: 'URL',
  Unknown: 'ANON',
};

const buildReplacements = (entities: DetectedEntity[]): ReplacementRow[] => {
  const counters: Record<string, number> = {};
  const valueKeyToPlaceholder: Record<string, string> = {};
  return entities.map((e) => {
    const key = e.type + '::' + e.value;
    if (valueKeyToPlaceholder[key]) {
      return { entity: e, placeholder: valueKeyToPlaceholder[key], enabled: true };
    }
    const prefix = PLACEHOLDER_PREFIXES[e.type] || 'ANON';
    counters[prefix] = (counters[prefix] || 0) + 1;
    const placeholder = '[' + prefix + '_' + counters[prefix] + ']';
    valueKeyToPlaceholder[key] = placeholder;
    return { entity: e, placeholder, enabled: true };
  });
};

export const AnonymizeModal: React.FC<AnonymizeModalProps> = ({
  open, text, onClose, onApplied,
}) => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ReplacementRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setRows([]);
      setError(null);
      return;
    }
    if (!text || text.trim().length === 0) {
      setError('Texte vide');
      return;
    }
    setLoading(true);
    setError(null);
    setRows([]);
    api.post('/anonymize/detect', { text })
      .then((res) => {
        const list: DetectedEntity[] = res.data?.entities || [];
        setRows(buildReplacements(list));
      })
      .catch((err) => {
        setError(err?.response?.data?.error || 'Détection impossible');
      })
      .finally(() => setLoading(false));
  }, [open, text]);

  const anonymizedPreview = useMemo(() => {
    if (rows.length === 0) return text;
    const enabled = rows.filter((r) => r.enabled);
    const sorted = [...enabled].sort((a, b) => b.entity.start - a.entity.start);
    let out = text;
    for (const r of sorted) {
      out = out.slice(0, r.entity.start) + r.placeholder + out.slice(r.entity.end);
    }
    return out;
  }, [text, rows]);

  const enabledCount = rows.filter((r) => r.enabled).length;

  const toggleRow = (idx: number) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, enabled: !r.enabled } : r)));
  };

  const updatePlaceholder = (idx: number, value: string) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, placeholder: value } : r)));
  };

  const handleApply = () => {
    if (enabledCount === 0) return;
    onApplied(anonymizedPreview);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>🎭 Anonymiser le document</span>
        <IconButton onClick={onClose} size="small" aria-label="Fermer">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
            <CircularProgress size={24} />
            <span>Détection des données personnelles...</span>
          </Box>
        )}
        {error && (
          <Box sx={{ color: 'error.main', p: 2 }}>Attention : {error}</Box>
        )}
        {!loading && !error && rows.length === 0 && (
          <Box sx={{ p: 2, color: 'text.secondary' }}>
            Aucune donnée personnelle détectée dans ce texte.
          </Box>
        )}
        {!loading && rows.length > 0 && (
          <Box>
            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
              {rows.length} donnée(s) personnelle(s) détectée(s). Décochez celles à conserver, ajustez les placeholders, puis appliquez.
            </Typography>

            {rows.map((r, idx) => (
              <Box
                key={r.entity.start + '-' + r.entity.end + '-' + idx}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  p: 1,
                  mb: 1,
                  border: '1px solid ' + (TYPE_COLORS[r.entity.type] || '#E5E7EB'),
                  borderRadius: 1,
                  bgcolor: r.enabled ? '#FAFAFA' : '#F3F4F6',
                  opacity: r.enabled ? 1 : 0.6,
                }}
              >
                <Checkbox checked={r.enabled} onChange={() => toggleRow(idx)} size="small" />
                <Chip
                  label={TYPE_LABELS[r.entity.type] || r.entity.type}
                  size="small"
                  sx={{
                    bgcolor: TYPE_COLORS[r.entity.type] || '#9CA3AF',
                    color: '#fff',
                    fontWeight: 700,
                    minWidth: 90,
                  }}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={r.entity.value}
                  >
                    {r.entity.value}
                  </Typography>
                </Box>
                <TextField
                  size="small"
                  value={r.placeholder}
                  onChange={(e) => updatePlaceholder(idx, e.target.value)}
                  disabled={!r.enabled}
                  sx={{ width: 180 }}
                  inputProps={{ style: { fontFamily: 'monospace' } }}
                />
              </Box>
            ))}

            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
                Aperçu du texte anonymisé
              </Typography>
              <Box
                sx={{
                  p: 1.5,
                  bgcolor: '#F9FAFB',
                  border: '1px solid #E5E7EB',
                  borderRadius: 1,
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  whiteSpace: 'pre-wrap',
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {anonymizedPreview}
              </Box>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button
          variant="contained"
          onClick={handleApply}
          disabled={loading || enabledCount === 0}
        >
          Appliquer ({enabledCount})
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AnonymizeModal;
