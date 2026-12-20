// frontend/src/components/InterviewPanel.tsx
import React, { useState } from 'react';
import { api } from '../services/api';

interface Props {
  transcriptions: any[];
  onRefresh: () => Promise<void> | void;
  onOpenTranscription?: (t: any) => void;
}

interface EditForm {
  participant_name: string;
  interview_date: string;
  interview_duration: string;
  interview_location: string;
}

const InterviewPanel: React.FC<Props> = ({ transcriptions, onRefresh, onOpenTranscription }) => {
  const interviews = transcriptions.filter((t: any) => t.is_interview);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<EditForm>({
    participant_name: '',
    interview_date: '',
    interview_duration: '',
    interview_location: '',
  });

  const openEdit = (t: any) => {
    setEditingId(t.id);
    const dateStr = t.interview_date
      ? (typeof t.interview_date === 'string' ? t.interview_date.slice(0, 10) : '')
      : '';
    setForm({
      participant_name: t.participant_name || '',
      interview_date: dateStr,
      interview_duration: t.interview_duration != null ? String(t.interview_duration) : '',
      interview_location: t.interview_location || '',
    });
  };

  const closeEdit = () => setEditingId(null);

  const saveEdit = async (id: string) => {
    setSaving(true);
    try {
      await api.patch(`/transcriptions/${id}/interview-meta`, {
        participant_name: form.participant_name || null,
        interview_date: form.interview_date ? new Date(form.interview_date).toISOString() : null,
        interview_duration: form.interview_duration ? Number(form.interview_duration) : null,
        interview_location: form.interview_location || null,
      });
      await onRefresh();
      setEditingId(null);
    } catch (e: any) {
      // eslint-disable-next-line no-alert
      alert(e?.response?.data?.message || 'Erreur lors de la mise a jour');
    } finally {
      setSaving(false);
    }
  };

  const removeInterview = async (id: string) => {
    if (!window.confirm('Retirer cet entretien de la liste ? La transcription reste intacte.')) return;
    setSaving(true);
    try {
      await api.patch(`/transcriptions/${id}/interview-meta`, { is_interview: false });
      await onRefresh();
    } catch (e: any) {
      // eslint-disable-next-line no-alert
      alert(e?.response?.data?.message || 'Erreur');
    } finally {
      setSaving(false);
    }
  };

  if (interviews.length === 0) {
    return (
      <div
        style={{
          padding: '40px 20px',
          textAlign: 'center',
          color: '#6B7280',
          border: '2px dashed #D1D5DB',
          borderRadius: '8px',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎙️</div>
        <p style={{ margin: 0 }}>Aucun entretien dans ce projet.</p>
        <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
          Marquez une transcription comme entretien depuis l&apos;onglet Transcriptions IA.
        </p>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: '13px', color: '#6B7280', marginBottom: '12px' }}>
        Les entretiens sont des documents qualitatifs codables comme les autres. Ouvrez-en un pour le coder.
      </p>

      {interviews.map((t: any) => {
        const isEditing = editingId === t.id;
        return (
          <div
            key={t.id}
            style={{
              padding: '14px',
              marginBottom: '10px',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '20px' }}>🎙️</span>
                <span style={{ fontWeight: 600 }}>{t.title}</span>
                {t.participant_name && (
                  <span style={{ fontSize: '12px', color: '#374151' }}>👤 {t.participant_name}</span>
                )}
              </div>

              {!isEditing && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {onOpenTranscription && (
                    <button
                      type="button"
                      onClick={() => onOpenTranscription(t)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #2563EB',
                        background: 'white',
                        color: '#2563EB',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                    >
                      Ouvrir le codage
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      background: 'white',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    Éditer
                  </button>
                  <button
                    type="button"
                    onClick={() => removeInterview(t.id)}
                    disabled={saving}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '6px',
                      border: '1px solid #FCA5A5',
                      background: 'white',
                      color: '#B91C1C',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    Retirer
                  </button>
                </div>
              )}
            </div>

            {!isEditing && (
              <div
                style={{
                  marginTop: '8px',
                  fontSize: '12px',
                  color: '#6B7280',
                  display: 'flex',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                {t.interview_date && <span>📅 {String(t.interview_date).slice(0, 10)}</span>}
                {t.interview_duration != null && <span>⏱️ {t.interview_duration} min</span>}
                {t.interview_location && <span>📍 {t.interview_location}</span>}
                {!t.interview_date && t.interview_duration == null && !t.interview_location && (
                  <span style={{ fontStyle: 'italic' }}>
                    Aucune metadonnee — cliquez sur Editer pour les renseigner.
                  </span>
                )}
              </div>
            )}

            {isEditing && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '12px',
                  backgroundColor: '#F9FAFB',
                  borderRadius: '8px',
                  display: 'grid',
                  gap: '10px',
                  gridTemplateColumns: 'minmax(0, 1fr)',
                }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#374151', marginBottom: '4px' }}>
                    Participant
                  </label>
                  <input
                    type="text"
                    value={form.participant_name}
                    onChange={(e) => setForm({ ...form, participant_name: e.target.value })}
                    placeholder="Nom du participant"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px',
                      border: '1px solid #D1D5DB',
                      borderRadius: '6px',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#374151', marginBottom: '4px' }}>
                      Date
                    </label>
                    <input
                      type="date"
                      value={form.interview_date}
                      onChange={(e) => setForm({ ...form, interview_date: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '6px',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#374151', marginBottom: '4px' }}>
                      Duree (min)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.interview_duration}
                      onChange={(e) => setForm({ ...form, interview_duration: e.target.value })}
                      placeholder="45"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '6px',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#374151', marginBottom: '4px' }}>
                    Lieu
                  </label>
                  <input
                    type="text"
                    value={form.interview_location}
                    onChange={(e) => setForm({ ...form, interview_location: e.target.value })}
                    placeholder="Lieu de l&apos;entretien (optionnel)"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px',
                      border: '1px solid #D1D5DB',
                      borderRadius: '6px',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={closeEdit}
                    disabled={saving}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      background: 'white',
                      cursor: 'pointer',
                    }}
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => saveEdit(t.id)}
                    disabled={saving}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      background: '#2563EB',
                      color: 'white',
                      cursor: 'pointer',
                    }}
                  >
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default InterviewPanel;
