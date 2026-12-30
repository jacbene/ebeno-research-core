// frontend/src/components/GlossaryEntryModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Box, IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { api } from '../services/api';

interface GlossaryEntry {
  id: string;
  entity_value: string;
  entity_type: string;
  language: string | null;
  aliases: string[] | null;
}

interface Props {
  open: boolean;
  entry: GlossaryEntry | null;
  projectId: string;
  onClose: () => void;
  onSaved: () => void;
}

const TYPES = ['Person', 'Place', 'Language', 'Organization', 'Term'];
const LANGS = ['fr', 'en', 'es', 'pt', 'ar'];

export const GlossaryEntryModal: React.FC<Props> = ({ open, entry, projectId, onClose, onSaved }) => {
  const [value, setValue] = useState('');
  const [type, setType] = useState('Person');
  const [language, setLanguage] = useState('');
  const [aliases, setAliases] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (entry) {
        setValue(entry.entity_value);
        setType(entry.entity_type);
        setLanguage(entry.language || '');
        setAliases((entry.aliases || []).join(', '));
      } else {
        setValue('');
        setType('Person');
        setLanguage('');
        setAliases('');
      }
      setError(null);
    }
  }, [open, entry?.id]);

  const isEdit = !!entry;

  const handleSubmit = async () => {
    if (!value.trim()) {
      setError('La valeur est requise');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const aliasList = aliases.split(',').map((a) => a.trim()).filter(Boolean);
      const payload: any = {
        entity_value: value.trim(),
        entity_type: type,
        language: language || null,
        aliases: aliasList.length > 0 ? aliasList : null,
      };
      if (isEdit && entry) {
        await api.patch('/glossary/' + entry.id, payload);
      } else {
        await api.post('/glossary/' + projectId, payload);
      }
      onSaved();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>{isEdit ? "Modifier l'entrée" : 'Ajouter au glossaire'}</span>
        <IconButton onClick={onClose} size="small" aria-label="Fermer" disabled={saving}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <TextField
          label="Valeur"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          fullWidth
          margin="normal"
          required
          disabled={saving}
          placeholder="Ex : Mvog-amougou"
        />
        <TextField
          label="Type"
          select
          value={type}
          onChange={(e) => setType(e.target.value)}
          fullWidth
          margin="normal"
          disabled={saving}
        >
          {TYPES.map((t) => (
            <MenuItem key={t} value={t}>{t}</MenuItem>
          ))}
        </TextField>
        {type === 'Term' && (
          <TextField
            label="Langue (optionnel)"
            select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            fullWidth
            margin="normal"
            disabled={saving}
          >
            <MenuItem value="">-- Aucune --</MenuItem>
            {LANGS.map((l) => (
              <MenuItem key={l} value={l}>{l.toUpperCase()}</MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          label="Alias (séparés par des virgules)"
          value={aliases}
          onChange={(e) => setAliases(e.target.value)}
          fullWidth
          margin="normal"
          disabled={saving}
          placeholder="Ex : Mvog Amougou, Mvogameau"
          helperText="Variantes utilisées pour les suggestions de correction"
        />
        {error && (
          <Box sx={{ mt: 1, color: 'error.main', fontSize: '13px' }}>{error}</Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>Annuler</Button>
        <Button
          onClick={handleSubmit}
          disabled={saving || !value.trim()}
          variant="contained"
        >
          {saving ? 'Enregistrement...' : (isEdit ? 'Enregistrer' : 'Ajouter')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default GlossaryEntryModal;
