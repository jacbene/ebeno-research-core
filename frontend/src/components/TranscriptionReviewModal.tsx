// frontend/src/components/TranscriptionReviewModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, IconButton, Box, Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

interface Transcription {
  id: string;
  title: string;
  transcriptText: string | null;
  audioUrl?: string | null;
  review_status?: string | null;
}

interface TranscriptionReviewModalProps {
  open: boolean;
  transcription: Transcription | null;
  onClose: () => void;
  onSaved: () => void;
}

export const TranscriptionReviewModal: React.FC<TranscriptionReviewModalProps> = ({
  open, transcription, onClose, onSaved,
}) => {
  const toast = useToast();
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && transcription) {
      setText(transcription.transcriptText || '');
      setError(null);
    }
  }, [open, transcription?.id]);

  const handleSaveDraft = async () => {
    if (!transcription) return;
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/transcriptions/${transcription.id}/review`, {
        transcriptText: text,
      });
      toast.addToast({ type: 'success', title: 'Brouillon enregistre' });
      onSaved();
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Erreur lors de l'enregistrement";
      setError(msg);
      toast.addToast({ type: 'error', title: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async () => {
    if (!transcription) return;
    if (!text.trim()) {
      setError('Le texte ne peut pas etre vide');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.patch(`/transcriptions/${transcription.id}/review`, {
        transcriptText: text,
        review_status: 'VALIDATED',
      });
      toast.addToast({ type: 'success', title: 'Transcription validee' });
      onSaved();
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erreur lors de la validation';
      setError(msg);
      toast.addToast({ type: 'error', title: msg });
    } finally {
      setSaving(false);
    }
  };

  const audioSrc = transcription?.audioUrl || (transcription as any)?.raw?.audioUrl;
  const isPendingReview = transcription?.review_status === 'PENDING_REVIEW';

  return (
    <Dialog open={open && !!transcription} onClose={onClose} maxWidth="md" fullWidth>
      {transcription && (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <span>✏️ Reviser la transcription</span>
              {isPendingReview && (
                <span style={{
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontSize: '10px',
                  fontWeight: 'bold',
                  backgroundColor: '#F59E0B20',
                  color: '#B45309',
                  border: '1px solid #F59E0B',
                }}>
                  ⏳ A reviser
                </span>
              )}
            </Box>
            <IconButton onClick={onClose} size="small" aria-label="Fermer" disabled={saving}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: 'text.secondary' }}>
              {transcription.title}
            </Typography>
            {audioSrc && (
              <Box sx={{ mb: 2 }}>
                <audio controls src={audioSrc} style={{ width: '100%' }} />
              </Box>
            )}
            <TextField
              label="Texte de la transcription"
              value={text}
              onChange={(e) => setText(e.target.value)}
              fullWidth
              multiline
              rows={14}
              disabled={saving}
              placeholder="Texte de la transcription..."
            />
            {error && (
              <Box sx={{ mt: 1, color: 'error.main', fontSize: '13px' }}>{error}</Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose} disabled={saving}>Annuler</Button>
            <Button onClick={handleSaveDraft} disabled={saving} variant="outlined">
              {saving ? 'Enregistrement...' : 'Enregistrer brouillon'}
            </Button>
            <Button onClick={handleValidate} disabled={saving} variant="contained">
              {saving ? 'Validation...' : 'Valider'}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};

export default TranscriptionReviewModal;
