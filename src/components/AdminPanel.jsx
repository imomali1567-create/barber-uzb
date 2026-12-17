import { useState } from 'react';
import { sendTelegramMessage } from '../services/telegram.js';

export function AdminPanel({
  barbers,
  onAddDiploma,
  bookings,
  onUpdateBookingStatus,
  hairstyles,
  onToggleStyleTrend,
  onToggleStyleActive,
  telegramConfig,
  onSaveTelegramConfig,
  onBackToSite,
  onLogout,
  lang,
  t,
}) {
  const [activeTab, setActiveTab] = useState('barbers');
  const [selectedDiploma, setSelectedDiploma] = useState(null);
  const [addingDiplomaFor, setAddingDiplomaFor] = useState(null);
  const [diplomaForm, setDiplomaForm] = useState({
    title: '',
    academy: '',
    year: 2026,
    credentialId: '',
  });
  const [menuSearch, setMenuSearch] = useState('');
  const [tgForm, setTgForm] = useState(telegramConfig);
  const [tgStatus, setTgStatus] = useState(null);
  const [tgSending, setTgSending] = useState(false);

  const totalDiplomas = barbers.reduce((sum, b) => sum + b.diplomas.length, 0);
  const avgExp = (
    barbers.reduce((sum, b) => sum + b.experienceYears, 0) / barbers.length
  ).toFixed(1);
  const activeBookings = bookings.filter((b) => b.status === 'confirmed');

  const getStyleName = (id) =>
    hairstyles.find((h) => h.id === id)?.name || `#${id}`;
  const getBarberName = (id) =>
    barbers.find((b) => b.id === id)?.name || id;

  const handleDiplomaSubmit = (e) => {
    e.preventDefault();
    if (!diplomaForm.title.trim() || !diplomaForm.academy.trim()) return;

    onAddDiploma(addingDiplomaFor.id, {
      id: `d-${Date.now()}`,
      title: diplomaForm.title.trim(),
      academy: diplomaForm.academy.trim(),
      year: Number(diplomaForm.year) || 2026,
      credentialId: diplomaForm.credentialId.trim() || `CERT-${Date.now().toString().slice(-4)}`,
      level: 'Verified Master',
    });

    setDiplomaForm({ title: '', academy: '', year: 2026, credentialId: '' });
    setAddingDiplomaFor(null);
  };

  const filteredStyles = hairstyles.filter((s) =>
    s.name.toLowerCase().includes(menuSearch.toLowerCase())
  );

  return (
    <div className="admin-layout">
      {/* ADMIN SIDEBAR */}
      <aside className="admin-sidebar" aria-label="Admin sidebar">
        <div>
          <div className="admin-brand-box">
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent)', fontWeight: 700 }}>
              IMPERIAL CUT ADMIN
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 2 }}>
              {t.adminSidebarTitle}
            </div>
          </div>

          <nav className="admin-nav-list">
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <span>📊 {t.adminTabOverview}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'barbers' ? 'active' : ''}`}
              onClick={() => setActiveTab('barbers')}
            >
              <span>💈 {t.adminTabBarbers}</span>
              <span className="admin-nav-badge">{barbers.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              <span>📅 {t.adminTabBookings}</span>
              <span className="admin-nav-badge">{activeBookings.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <span>✂️ {t.adminTabMenu}</span>
              <span className="admin-nav-badge">{hairstyles.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'telegram' ? 'active' : ''}`}
              onClick={() => setActiveTab('telegram')}
            >
              <span>✈️ {t.adminTabTelegram}</span>
              <span className="admin-nav-badge">
                {telegramConfig?.enabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBackToSite}>
            ← {t.adminBackSite}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
            {t.adminLogout}
          </button>
        </div>
      </aside>

      {/* ADMIN MAIN CONTENT */}
      <main className="admin-main">
        {/* STATS ROW */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t.adminStatsBarbers}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {barbers.length}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t.adminStatsDiplomas}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {totalDiplomas}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t.adminStatsAvgExp}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {avgExp} {t.yearsExp}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {t.adminStatsBookings}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {activeBookings.length}
            </div>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {t.adminTabOverview}
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.tableBarber}</th>
                    <th>{t.yearsExp}</th>
                    <th>{t.diplomasCount}</th>
                    <th>{t.adminStatsBookings}</th>
                    <th>Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {barbers.map((b) => {
                    const count = activeBookings.filter((bk) => bk.barberId === b.id).length;
                    return (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.name}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {b.role[lang] || b.role.uz}
                          </div>
                        </td>
                        <td>
                          <span className="barber-exp-pill">
                            {b.experienceYears} {t.yearsExp}
                          </span>
                        </td>
                        <td>{b.diplomas.length} {t.diplomasCount}</td>
                        <td>{count}</td>
                        <td>★ {b.rating}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7 BARBERS & DIPLOMAS TAB */}
        {activeTab === 'barbers' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {t.adminTabBarbers}
            </h2>
            <div className="admin-barber-grid">
              {barbers.map((barber) => (
                <article key={barber.id} className="admin-barber-card">
                  <div className="barber-card-top">
                    <div className="barber-identity">
                      <div className="barber-avatar">{barber.initials}</div>
                      <div>
                        <h3 className="barber-name">{barber.name}</h3>
                        <div className="barber-role">
                          {barber.role[lang] || barber.role.uz}
                        </div>
                      </div>
                    </div>
                    <span className="barber-exp-pill">
                      {barber.experienceYears} {t.yearsExp}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {barber.bio[lang] || barber.bio.uz}
                  </p>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <div>🎯 {barber.specialty[lang] || barber.specialty.uz}</div>
                    <div style={{ marginTop: 4 }}>📞 {barber.phone} • ★ {barber.rating}</div>
                  </div>

                  <div className="diploma-list">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.84rem' }}>
                        🎓 {barber.diplomas.length} {t.diplomasCount}
                      </strong>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setAddingDiplomaFor(barber)}
                      >
                        {t.addDiploma}
                      </button>
                    </div>

                    {barber.diplomas.map((dip) => (
                      <div key={dip.id} className="diploma-item">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{dip.title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {dip.academy} • {dip.year} • ID: {dip.credentialId}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => setSelectedDiploma({ barber, dip })}
                        >
                          {t.viewDiploma}
                        </button>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {t.adminTabBookings}
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.tableClient}</th>
                    <th>{t.tableBarber}</th>
                    <th>{t.tableStyle}</th>
                    <th>{t.tableDateTime}</th>
                    <th>{t.tableStatus}</th>
                    <th>{t.tableAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((bk) => (
                    <tr key={bk.id}>
                      <td>
                        <strong>{bk.clientName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {bk.clientPhone}
                        </div>
                      </td>
                      <td>{getBarberName(bk.barberId)}</td>
                      <td>{getStyleName(bk.styleId)}</td>
                      <td>
                        {bk.date} • <strong>{bk.time}</strong>
                      </td>
                      <td>
                        <span
                          className={`barber-exp-pill`}
                          style={
                            bk.status === 'cancelled'
                              ? { background: 'var(--danger-soft)', color: 'var(--danger)' }
                              : bk.status === 'completed'
                              ? { background: 'var(--success-soft)', color: 'var(--success)' }
                              : undefined
                          }
                        >
                          {bk.status === 'confirmed'
                            ? t.statusConfirmed
                            : bk.status === 'completed'
                            ? t.statusCompleted
                            : t.cancelBooking}
                        </span>
                      </td>
                      <td>
                        {bk.status === 'confirmed' && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => onUpdateBookingStatus(bk.id, 'completed')}
                            >
                              {t.completeBooking}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => onUpdateBookingStatus(bk.id, 'cancelled')}
                            >
                              {t.cancelBooking}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 50 HAIRSTYLES CATALOG TAB */}
        {activeTab === 'menu' && (
          <div>
            <div className="menu-controls">
              <h2 className="section-title">{t.adminTabMenu}</h2>
              <div className="search-box">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  className="search-input"
                  placeholder={t.searchPlaceholder}
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t.tableStyle}</th>
                    <th>Price</th>
                    <th>{t.toggleTrend}</th>
                    <th>{t.adminMenuStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStyles.map((st) => (
                    <tr key={st.id}>
                      <td>#{String(st.id).padStart(2, '0')}</td>
                      <td>
                        <strong>{st.name}</strong>
                      </td>
                      <td>
                        {new Intl.NumberFormat('ru-RU').format(st.price)} {t.currency}
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${st.isTrend2026 ? 'btn-primary' : 'btn-outline'}`}
                          onClick={() => onToggleStyleTrend(st.id)}
                        >
                          {st.isTrend2026 ? '★ 2026 Trend' : 'Standard'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${st.hidden ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => onToggleStyleActive(st.id)}
                        >
                          {st.hidden ? t.hidden : t.active}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TELEGRAM BOT TAB */}
        {activeTab === 'telegram' && (
          <div style={{ maxWidth: 620 }}>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              {t.telegramTitle}
            </h2>
            <p
              style={{
                fontSize: '0.92rem',
                color: 'var(--text-secondary)',
                marginBottom: 20,
                lineHeight: 1.5,
              }}
            >
              {t.telegramDesc}
            </p>

            {tgStatus && (
              <div
                className={
                  tgStatus.type === 'error' ? 'alert-error' : 'alert-success'
                }
              >
                {tgStatus.message}
              </div>
            )}

            <form
              className="admin-barber-card"
              onSubmit={(e) => {
                e.preventDefault();
                onSaveTelegramConfig(tgForm);
                setTgStatus({ type: 'success', message: t.telegramSavedMsg });
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(tgForm.enabled)}
                  onChange={(e) =>
                    setTgForm((p) => ({ ...p, enabled: e.target.checked }))
                  }
                />
                {t.telegramEnabledLabel}
              </label>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tg-token">
                  {t.telegramTokenLabel}
                </label>
                <input
                  id="tg-token"
                  type="password"
                  className="form-control"
                  placeholder="123456789:AAH..."
                  value={tgForm.botToken}
                  onChange={(e) =>
                    setTgForm((p) => ({ ...p, botToken: e.target.value }))
                  }
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="tg-chat-id">
                  {t.telegramChatIdLabel}
                </label>
                <input
                  id="tg-chat-id"
                  type="text"
                  className="form-control"
                  placeholder="123456789"
                  value={tgForm.chatId}
                  onChange={(e) =>
                    setTgForm((p) => ({ ...p, chatId: e.target.value }))
                  }
                />
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">
                  {t.telegramSaveBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={tgSending}
                  onClick={async () => {
                    setTgSending(true);
                    setTgStatus(null);
                    onSaveTelegramConfig(tgForm);
                    const res = await sendTelegramMessage(
                      tgForm.botToken,
                      tgForm.chatId,
                      '✅ <b>IMPERIAL CUT</b> — Telegram bot va ID muvaffaqiyatli ulandi!'
                    );
                    setTgSending(false);
                    if (res.ok) {
                      setTgStatus({
                        type: 'success',
                        message: t.telegramTestSuccess,
                      });
                    } else {
                      setTgStatus({
                        type: 'error',
                        message: `${t.telegramTestError}${res.error}`,
                      });
                    }
                  }}
                >
                  {tgSending ? '...' : t.telegramTestBtn}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* DIPLOMA CERTIFICATE MODAL */}
      {selectedDiploma && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedDiploma(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.diplomaVerifyTitle}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSelectedDiploma(null)}
                aria-label={t.close}
              >
                ✕
              </button>
            </div>

            <div className="diploma-cert-card">
              <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.16em', color: 'var(--accent)', fontWeight: 700 }}>
                {selectedDiploma.dip.academy}
              </div>
              <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', margin: '14px 0 8px' }}>
                {selectedDiploma.dip.title}
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 18 }}>
                Awarded to <strong>{selectedDiploma.barber.name}</strong> ({selectedDiploma.barber.experienceYears} {t.yearsExp})
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', fontSize: '0.84rem' }}>
                <span className="meta-chip">📅 {selectedDiploma.dip.year}</span>
                <span className="meta-chip">🏅 {selectedDiploma.dip.level}</span>
                <span className="meta-chip">🔖 {selectedDiploma.dip.credentialId}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD DIPLOMA MODAL */}
      {addingDiplomaFor && (
        <div
          className="modal-backdrop"
          onClick={() => setAddingDiplomaFor(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {t.addDiploma} — {addingDiplomaFor.name}
              </h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setAddingDiplomaFor(null)}
                aria-label={t.close}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDiplomaSubmit}>
              <div className="form-field">
                <label className="form-label">{t.diplomaName}</label>
                <input
                  type="text"
                  className="form-control"
                  value={diplomaForm.title}
                  onChange={(e) =>
                    setDiplomaForm((p) => ({ ...p, title: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-field">
                <label className="form-label">{t.diplomaAcademy}</label>
                <input
                  type="text"
                  className="form-control"
                  value={diplomaForm.academy}
                  onChange={(e) =>
                    setDiplomaForm((p) => ({ ...p, academy: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">{t.diplomaYear}</label>
                  <input
                    type="number"
                    className="form-control"
                    value={diplomaForm.year}
                    onChange={(e) =>
                      setDiplomaForm((p) => ({ ...p, year: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t.diplomaCode}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={diplomaForm.credentialId}
                    onChange={(e) =>
                      setDiplomaForm((p) => ({ ...p, credentialId: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setAddingDiplomaFor(null)}
                >
                  {t.close}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t.saveDiploma}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
