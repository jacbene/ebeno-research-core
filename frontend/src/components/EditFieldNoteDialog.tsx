// frontend/src/components/EditFieldNoteDialog.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Box, IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { api } from '../services/api';
import { useDraft, clearDraftByKey } from '../hooks/useDraft';
import type { FieldNote } from './ViewFieldNoteModal';
import { AnonymizeModal } from './AnonymizeModal';

interface EditFieldNoteDialogProps {
  open: boolean;
  note: FieldNote | null;
  onClose: () => void;
  onSaved: (updated: FieldNote) => void;
  projectId?: string | null;
}

interface NoteDraft {
  title: string;
  content: string;
  type: string;
  location: { lat: number; lng: number } | null;
  source_type: string | null;
  source_reference_id: string | null;
}

const NOTE_TYPES = ['OBSERVATION', 'INTERVIEW', 'REFLECTION', 'PHOTO', 'AUDIO', 'VIDEO', 'DOCUMENT'];

export const EditFieldNoteDialog: React.FC<EditFieldNoteDialogProps> = ({
  open, note, onClose, onSaved, projectId,
}) => {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anonymizeOpen, setAnonymizeOpen] = useState(false);
  const [interviews, setInterviews] = useState<any[]>([]);

  const initialDraft: NoteDraft = note ? {
    title: note.title,
    content: note.content,
    type: note.type,
    location: note.location,
    source_type: (note as any).source_type ?? null,
    source_reference_id: (note as any).source_reference_id ?? null,
  } : { title: '', content: '', type: 'OBSERVATION', location: null, source_type: null, source_reference_id: null };

  const draft = useDraft<NoteDraft>(
    open && note ? `field-note-edit-${note.id}` : null,
    initialDraft,
    { debounceMs: 800 },
  );

  useEffect(() => {
    if (open) setError(null);
  }, [open, note?.id]);

  useEffect(() => {
    if (!open || !projectId) return;
    api.get(`/transcriptions?projectId=${projectId}&isInterview=true&limit=100`)
      .then((res: any) => {
        setInterviews(res?.data?.data?.transcriptions || []);
      })
      .catch(() => {});
  }, [open, projectId]);

  const handleSave = async () => {
    if (!note) return;
    if (!draft.value.title.trim() || !draft.value.content.trim()) {
      setError('Titre et contenu requis');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await api.put(`/field-data/${note.id}`, {
        title: draft.value.title.trim(),
        content: draft.value.content.trim(),
        type: draft.value.type,
        location: draft.value.location,
        source_type: draft.value.source_type,
        source_reference_id: draft.value.source_reference_id,
      });
      if (!res.data?.success) throw new Error(res.data?.error || 'Erreur serveur');
      clearDraftByKey(`field-note-edit-${note.id}`);
      draft.clearDraft();
      onSaved(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Impossible de sauvegarder');
    } finally {
      setSaving(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      draft.setValue({
        ...draft.value,
        location: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      });
    });
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <>
    <Dialog open={open && !!note} onClose={handleClose} maxWidth="sm" fullWidth>
      {note && (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Modifier la note</span>
            <IconButton onClick={handleClose} size="small" aria-label="Fermer">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            {draft.hasDraft && (
              <Box sx={{ mb: 2, p: 1, bgcolor: '#EEF2FF', borderRadius: 1, fontSize: '12px', color: '#4A6CF7' }}>
                💾 Brouillon restauré automatiquement
              </Box>
            )}
            <TextField
              label="Titre"
              value={draft.value.title}
              onChange={(e) => draft.setValue({ ...draft.value, title: e.target.value })}
              fullWidth
              margin="normal"
              required
            />
            <TextField
              label="Type"
              select
              value={draft.value.type}
              onChange={(e) => draft.setValue({ ...draft.value, type: e.target.value })}
              fullWidth
              margin="normal"
            >
              {NOTE_TYPES.map((t) => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
            <TextField
              label="Entretien lié"
              select
              value={draft.value.source_reference_id || ''}
              onChange={(e) => {
                const v = e.target.value;
                draft.setValue({
                  ...draft.value,
                  source_type: v ? 'INTERVIEW' : null,
                  source_reference_id: v || null,
                });
              }}
              fullWidth
              margin="normal"
              disabled={!projectId}
              helperText={!projectId ? 'Projet requis pour lier un entretien' : undefined}
            >
              <MenuItem value="">Aucun</MenuItem>
              {interviews.map((it) => (
                <MenuItem key={it.id} value={it.id}>
                  {it.title}{it.participant_name ? ` — ${it.participant_name}` : ''}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Contenu"
              value={draft.value.content}
              onChange={(e) => draft.setValue({ ...draft.value, content: e.target.value })}
              fullWidth
              margin="normal"
              multiline
              rows={6}
              required
            />
            <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button size="small" startIcon={<MyLocationIcon />} onClick={handleGetLocation}>
                Mettre à jour la position
              </Button>
              {draft.value.location && (
                <Box sx={{ fontSize: '12px', color: '#666' }}>
                  📍 {draft.value.location.lat.toFixed(5)}, {draft.value.location.lng.toFixed(5)}
                </Box>
              )}
            </Box>
            {error && (
              <Box sx={{ mt: 2, color: 'error.main', fontSize: '13px' }}>{error}</Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              variant="outlined"
              onClick={() => setAnonymizeOpen(true)}
              disabled={saving || !draft.value.content.trim()}
              sx={{ mr: 'auto' }}
            >
              🎭 Anonymiser
            </Button>
            <Button onClick={handleClose} disabled={saving}>Annuler</Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving || !draft.value.title.trim() || !draft.value.content.trim()}
            >
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
    <AnonymizeModal
      open={anonymizeOpen}
      text={draft.value.content}
      onClose={() => setAnonymizeOpen(false)}
      onApplied={(anonymized) => {
        draft.setValue({ ...draft.value, content: anonymized });
        setAnonymizeOpen(false);
      }}
    />
    </>
  );
};
