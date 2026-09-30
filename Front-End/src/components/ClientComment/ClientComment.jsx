import { useState } from 'react';
import { updateClient } from '../../api/clients';

export const COMMENT_MAX_LENGTH = 1000;

/* Shared comment controls for the Clients and Broker tables. */
export function ClientCommentCell({ client, canEdit, onEdit, onSaved }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const comment = (client.comment || '').trim();
  const actionStyle = { border: 'none', background: 'none', padding: '3px 0', cursor: 'pointer', color: '#2563eb', fontSize: 12, fontWeight: 600 };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setError('');
    try {
      await updateClient(client.id, { comment: '' });
      setConfirmDelete(false);
      onSaved('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  if (!comment) {
    if (!canEdit) return <span style={{ color: '#9ca3af', fontSize: 13 }}>—</span>;
    return (
      <button type="button" onClick={() => onEdit(client)} title="Add comment" style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer', color: '#2563eb', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>
        + Add
      </button>
    );
  }

  const textStyle = { display: 'block', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13, textAlign: 'left' };
  if (!canEdit) return <span title={comment} style={textStyle}>{comment}</span>;
  return (
    <div>
      <button type="button" disabled={deleting} onClick={() => onEdit(client)} title={comment} style={{ ...textStyle, border: 'none', background: 'none', padding: 0, cursor: 'pointer', color: 'inherit', font: 'inherit', fontSize: 13 }}>
        {comment}
      </button>
      {confirmDelete ? (
        <div role="group" aria-label={`Delete comment for ${client.name}`}>
          <span style={{ display: 'block', fontSize: 12 }}>Delete this comment?</span>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="button" disabled={deleting} onClick={handleDelete} style={{ ...actionStyle, color: '#dc2626' }}>{deleting ? 'Deleting...' : 'Confirm delete'}</button>
            <button type="button" disabled={deleting} onClick={() => { setConfirmDelete(false); setError(''); }} style={actionStyle}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
          <button type="button" className="um__action-btn um__action-btn--edit" onClick={() => onEdit(client)} title="Edit comment" aria-label={`Edit comment for ${client.name}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button type="button" className="um__action-btn um__action-btn--delete" onClick={() => setConfirmDelete(true)} title="Delete comment" aria-label={`Delete comment for ${client.name}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="14" height="14">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" />
            </svg>
          </button>
        </div>
      )}
      {error && <span role="alert" style={{ display: 'block', maxWidth: 180, whiteSpace: 'normal', fontSize: 12, color: '#dc2626' }}>{error}</span>}
    </div>
  );
}

export function ClientCommentModal({ client, onClose, onSaved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [comment, setComment] = useState(client.comment || '');

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    setSaving(true);
    try {
      const res = await updateClient(client.id, { comment: comment.trim() });
      onSaved(res.data?.data?.comment ?? comment.trim());
    }
    catch (err) { setError(err.response?.data?.message || 'Failed to save comment.'); setSaving(false); }
  };

  return (
    <div onClick={onClose} className="bd-modal-overlay" style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div onClick={e => e.stopPropagation()} className="bd-modal" style={{ background: '#fff', borderRadius: 14, width: '100%', maxWidth: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.18)', overflow: 'hidden' }}>
        <div className="bms-dialog__header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px 18px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#ffffff' }}>Client Comment</h2>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: 'rgba(255,255,255,0.72)' }}>{client.name} · <strong>{client.arc_id}</strong></p>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)', padding: 4, borderRadius: 6, display: 'flex' }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{ padding: '24px 24px 8px' }}>
            {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 18 }}>{error}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>Comment</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={COMMENT_MAX_LENGTH}
                rows={5}
                autoFocus
                placeholder="Add any information about this client"
                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, color: '#111827', background: '#fff', outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.4 }}
              />
            </div>
            <p style={{ margin: '8px 0 0', fontSize: 12, color: '#6b7280' }}>{comment.length} / {COMMENT_MAX_LENGTH} · Shown in both the Clients and Broker pages. Leave empty to remove the comment.</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, padding: '20px 24px', borderTop: '1px solid #f1f5f9', marginTop: 16 }}>
            <button type="button" className="ph-btn ph-btn--ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="ph-btn ph-btn--primary" disabled={saving}>{saving ? 'Saving...' : 'Save Comment'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
