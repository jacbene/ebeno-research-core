// frontend/src/components/ViewFieldNoteModal.tsx
import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Chip, Typography, Box, IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export interface FieldNote {
  id: string;
  title: string;
  content: string;
  type: string;
  location: { lat: number; lng: number } | null;
  created_at?: string;
  updated_at?: string;
  isPendingSync?: boolean;
  source_type?: string | null;
  source_reference_id?: string | null;
}

interface ViewFieldNoteModalProps {
  open: boolean;
  note: FieldNote | null;
  onClose: () => void;
  onEdit: () => void;
}

export const ViewFieldNoteModal: React.FC<ViewFieldNoteModalProps> = ({
  open, note, onClose, onEdit,
}) => {
  return (
    <Dialog open={open && !!note} onClose={onClose} maxWidth="sm" fullWidth>
      {note && (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>{note.title}</span>
            <IconButton onClick={onClose} size="small" aria-label="Fermer">
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Box sx={{ mb: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip label={note.type} size="small" />
              {note.isPendingSync && (
                <Chip label="En attente de sync" size="small" color="warning" />
              )}
            </Box>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mb: 2 }}>
              {note.content}
            </Typography>
            {note.location && (
              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  📍 Localisation : {note.location.lat.toFixed(5)}, {note.location.lng.toFixed(5)}
                </Typography>
              </Box>
            )}
            {note.updated_at && (
              <Typography variant="caption" color="text.secondary">
                Modifié : {new Date(note.updated_at).toLocaleString()}
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Fermer</Button>
            <Button variant="contained" onClick={onEdit}>Modifier</Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
};
