import { useState } from 'react';

export function AdminLoginModal({ isOpen, onClose, onSuccess, t }) {
  const [login, setLogin] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (login.trim() === '0000' && code.trim() === 'salom') {
      setError('');
      setLogin('');
      setCode('');
      onSuccess();
    } else {
      setError(t.adminAuthError);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t.adminLoginTitle}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ✕
          </button>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          {t.adminLoginDesc}
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="admin-login">
              {t.adminLoginLabel}
            </label>
            <input
              id="admin-login"
              type="text"
              className="form-control"
              placeholder="0000"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="admin-code">
              {t.adminCodeLabel}
            </label>
            <input
              id="admin-code"
              type="password"
              className="form-control"
              placeholder="•••••"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {t.close}
            </button>
            <button type="submit" className="btn btn-primary">
              {t.adminLoginBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
