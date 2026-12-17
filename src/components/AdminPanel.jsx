import { useMemo, useState } from 'react';
import { TIME_SLOTS, getBarberPhoto, getUpcomingDates } from '../data/barbers.js';
import { getHairstylePhoto } from '../data/hairstyles.js';
import { sendTelegramMessage } from '../services/telegram.js';

export function AdminPanel({
  barbers,
  onUpdateBarber,
  onAddDiploma,
  onDeleteDiploma,
  bookings,
  onAddBooking,
  onUpdateBookingStatus,
  onDeleteBooking,
  hairstyles,
  onAddHairstyle,
  onUpdateStylePrice,
  onBulkAdjustPrices,
  onToggleStyleTrend,
  onToggleStyleActive,
  auditLogs,
  onLogAudit,
  onResetDemoData,
  telegramConfig,
  onSaveTelegramConfig,
  onBackToSite,
  onLogout,
  lang,
  t,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  // Modals & Interactive states
  const [selectedDiploma, setSelectedDiploma] = useState(null);
  const [addingDiplomaFor, setAddingDiplomaFor] = useState(null);
  const [editingBarber, setEditingBarber] = useState(null);
  const [walkInModal, setWalkInModal] = useState(null);
  const [newStyleModal, setNewStyleModal] = useState(false);

  const [diplomaForm, setDiplomaForm] = useState({
    title: '',
    academy: '',
    year: 2026,
    credentialId: '',
    level: 'Verified Master',
  });

  const [barberForm, setBarberForm] = useState(null);
  const [walkInForm, setWalkInForm] = useState({
    barberId: barbers[0]?.id || 'b1',
    styleId: hairstyles[0]?.id || 1,
    date: getUpcomingDates()[0].iso,
    time: '10:00',
    clientName: '',
    clientPhone: '',
  });

  const [newStyleForm, setNewStyleForm] = useState({
    name: '',
    category: 'fade',
    price: 120000,
    duration: 45,
    isTrend2026: true,
    description: '',
  });

  // Matrix & Filters
  const [dates] = useState(getUpcomingDates);
  const [matrixDate, setMatrixDate] = useState(() => getUpcomingDates()[0].iso);
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingBarberFilter, setBookingBarberFilter] = useState('all');
  const [menuCatFilter, setMenuCatFilter] = useState('all');
  const [barberSort, setBarberSort] = useState('exp');

  // Telegram settings
  const [tgForm, setTgForm] = useState(telegramConfig);
  const [tgStatus, setTgStatus] = useState(null);
  const [tgSending, setTgSending] = useState(false);

  const styleMap = useMemo(
    () => new Map(hairstyles.map((h) => [h.id, h])),
    [hairstyles]
  );
  const barberMap = useMemo(
    () => new Map(barbers.map((b) => [b.id, b])),
    [barbers]
  );

  // Live KPIs & Analytics
  const validBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'cancelled'),
    [bookings]
  );

  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed'),
    [bookings]
  );

  const projectedRevenue = useMemo(() => {
    return validBookings.reduce(
      (sum, b) => sum + (styleMap.get(b.styleId)?.price || 0),
      0
    );
  }, [validBookings, styleMap]);

  const totalDiplomas = useMemo(
    () => barbers.reduce((sum, b) => sum + b.diplomas.length, 0),
    [barbers]
  );

  const avgRating = useMemo(() => {
    const sum = barbers.reduce((s, b) => s + Number(b.rating || 4.9), 0);
    return (sum / Math.max(barbers.length, 1)).toFixed(2);
  }, [barbers]);

  const todayOccupancy = useMemo(() => {
    const todayIso = dates[0].iso;
    const todayBooked = validBookings.filter((b) => b.date === todayIso).length;
    const totalSlots = barbers.length * TIME_SLOTS.length;
    return Math.round((todayBooked / Math.max(totalSlots, 1)) * 100);
  }, [validBookings, dates, barbers.length]);

  // Barber analytics breakdown
  const barberStats = useMemo(() => {
    return barbers.map((b) => {
      const bBookings = validBookings.filter((bk) => bk.barberId === b.id);
      const rev = bBookings.reduce(
        (sum, bk) => sum + (styleMap.get(bk.styleId)?.price || 0),
        0
      );
      return {
        ...b,
        bookingCount: bBookings.length,
        revenue: rev,
      };
    });
  }, [barbers, validBookings, styleMap]);

  const maxBarberRevenue = useMemo(
    () => Math.max(...barberStats.map((b) => b.revenue), 1),
    [barberStats]
  );

  // Category demand breakdown
  const categoryDemand = useMemo(() => {
    const counts = {};
    validBookings.forEach((bk) => {
      const cat = styleMap.get(bk.styleId)?.category || 'fade';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    const maxVal = Math.max(...Object.values(counts), 1);
    return ['fade', 'textured', 'classic', 'beard', 'medium', 'buzz'].map(
      (cat) => ({
        cat,
        count: counts[cat] || 0,
        pct: Math.round(((counts[cat] || 0) / maxVal) * 100),
      })
    );
  }, [validBookings, styleMap]);

  // Aggregated Clients CRM
  const clientsCrm = useMemo(() => {
    const map = new Map();
    bookings.forEach((bk) => {
      const key = `${bk.clientName.toLowerCase()}|${bk.clientPhone}`;
      const existing = map.get(key) || {
        name: bk.clientName,
        phone: bk.clientPhone,
        visits: 0,
        spent: 0,
        lastDate: bk.date,
        barberCounts: {},
      };
      if (bk.status !== 'cancelled') {
        existing.visits += 1;
        existing.spent += styleMap.get(bk.styleId)?.price || 0;
        existing.barberCounts[bk.barberId] =
          (existing.barberCounts[bk.barberId] || 0) + 1;
      }
      if (bk.date > existing.lastDate) existing.lastDate = bk.date;
      map.set(key, existing);
    });

    return Array.from(map.values())
      .map((c) => {
        const favId = Object.entries(c.barberCounts).sort(
          (a, b) => b[1] - a[1]
        )[0]?.[0];
        return {
          ...c,
          favBarber: barberMap.get(favId)?.name || '—',
        };
      })
      .filter((c) => {
        if (!globalSearch.trim()) return true;
        const q = globalSearch.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.spent - a.spent);
  }, [bookings, styleMap, barberMap, globalSearch]);

  // Sorted & Filtered Barbers
  const sortedBarbers = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    return [...barberStats]
      .filter((b) => {
        if (!q) return true;
        return (
          b.name.toLowerCase().includes(q) ||
          b.diplomas.some((d) => d.title.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (barberSort === 'exp') return b.experienceYears - a.experienceYears;
        if (barberSort === 'rating') return b.rating - a.rating;
        return b.bookingCount - a.bookingCount;
      });
  }, [barberStats, barberSort, globalSearch]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    return bookings.filter((bk) => {
      if (bookingStatusFilter !== 'all' && bk.status !== bookingStatusFilter) {
        return false;
      }
      if (
        bookingBarberFilter !== 'all' &&
        bk.barberId !== bookingBarberFilter
      ) {
        return false;
      }
      if (q) {
        const bName = (barberMap.get(bk.barberId)?.name || '').toLowerCase();
        const sName = (styleMap.get(bk.styleId)?.name || '').toLowerCase();
        return (
          bk.clientName.toLowerCase().includes(q) ||
          bk.clientPhone.toLowerCase().includes(q) ||
          bName.includes(q) ||
          sName.includes(q)
        );
      }
      return true;
    });
  }, [
    bookings,
    bookingStatusFilter,
    bookingBarberFilter,
    globalSearch,
    barberMap,
    styleMap,
  ]);

  // Filtered Hairstyles
  const filteredStyles = useMemo(() => {
    const q = globalSearch.toLowerCase().trim();
    return hairstyles.filter((s) => {
      if (menuCatFilter === 'trend2026' && !s.isTrend2026) return false;
      if (
        menuCatFilter !== 'all' &&
        menuCatFilter !== 'trend2026' &&
        s.category !== menuCatFilter
      ) {
        return false;
      }
      if (q) {
        return s.name.toLowerCase().includes(q);
      }
      return true;
    });
  }, [hairstyles, menuCatFilter, globalSearch]);

  const fmtMoney = (val) => new Intl.NumberFormat('ru-RU').format(val || 0);

  const exportBookingsCsv = () => {
    const headers = ['ID', 'Client', 'Phone', 'Barber', 'Hairstyle', 'Date', 'Time', 'Status'];
    const rows = filteredBookings.map((bk) => [
      bk.id,
      bk.clientName,
      bk.clientPhone,
      barberMap.get(bk.barberId)?.name || bk.barberId,
      styleMap.get(bk.styleId)?.name || bk.styleId,
      bk.date,
      bk.time,
      bk.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imperial-cut-bookings-${dates[0].iso}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onLogAudit(`Exported ${rows.length} bookings to CSV`);
  };

  const exportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      barbers,
      hairstyles,
      bookings,
      auditLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imperial-cut-backup-${dates[0].iso}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onLogAudit('Downloaded full JSON system backup');
  };

  const handleDiplomaSubmit = (e) => {
    e.preventDefault();
    if (!diplomaForm.title.trim() || !diplomaForm.academy.trim()) return;
    onAddDiploma(addingDiplomaFor.id, {
      id: `d-${Date.now()}`,
      title: diplomaForm.title.trim(),
      academy: diplomaForm.academy.trim(),
      year: Number(diplomaForm.year) || 2026,
      credentialId:
        diplomaForm.credentialId.trim() ||
        `CERT-${Date.now().toString().slice(-4)}`,
      level: diplomaForm.level.trim() || 'Verified Master',
    });
    setDiplomaForm({
      title: '',
      academy: '',
      year: 2026,
      credentialId: '',
      level: 'Verified Master',
    });
    setAddingDiplomaFor(null);
  };

  const handleWalkInSubmit = (e) => {
    e.preventDefault();
    if (!walkInForm.clientName.trim() || !walkInForm.clientPhone.trim()) return;
    onAddBooking({
      barberId: walkInForm.barberId,
      styleId: Number(walkInForm.styleId),
      date: walkInForm.date,
      time: walkInForm.time,
      clientName: walkInForm.clientName.trim(),
      clientPhone: walkInForm.clientPhone.trim(),
    });
    setWalkInModal(null);
  };

  const handleCreateStyle = (e) => {
    e.preventDefault();
    if (!newStyleForm.name.trim()) return;
    onAddHairstyle({
      name: newStyleForm.name.trim(),
      category: newStyleForm.category,
      price: Number(newStyleForm.price) || 120000,
      duration: Number(newStyleForm.duration) || 45,
      isTrend2026: newStyleForm.isTrend2026,
      silhouette: newStyleForm.category === 'beard' ? 'beard' : 'fade',
      description: {
        uz: newStyleForm.description.trim() || 'Zamonaviy erkaklar soch turmagi.',
        ru: newStyleForm.description.trim() || 'Современная мужская стрижка.',
        en: newStyleForm.description.trim() || 'Modern precision men’s haircut.',
      },
    });
    setNewStyleForm({
      name: '',
      category: 'fade',
      price: 120000,
      duration: 45,
      isTrend2026: true,
      description: '',
    });
    setNewStyleModal(false);
  };

  const catLabelMap = {
    fade: t.catFade,
    textured: t.catTextured,
    classic: t.catClassic,
    beard: t.catBeard,
    medium: t.catMedium,
    buzz: t.catBuzz,
  };

  return (
    <div className={`admin-layout ${sidebarCollapsed ? 'collapsed' : ''}`}>
      {/* ENTERPRISE ADMIN SIDEBAR */}
      <aside className="admin-sidebar" aria-label="Admin sidebar">
        <div>
          <div className="admin-brand-box" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div className="admin-hide-collapsed">
              <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent)', fontWeight: 800 }}>
                IMPERIAL ERP v2.6
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: 2 }}>
                {t.adminSidebarTitle}
              </div>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSidebarCollapsed((p) => !p)}
              title="Toggle sidebar"
              style={{ width: 32, height: 32 }}
            >
              {sidebarCollapsed ? '»' : '«'}
            </button>
          </div>

          <nav className="admin-nav-list">
            <div className="admin-nav-group-label admin-hide-collapsed">Operations</div>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
              title={t.adminTabOverview}
            >
              <span>📊 <span className="admin-hide-collapsed">{t.adminTabOverview}</span></span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'matrix' ? 'active' : ''}`}
              onClick={() => setActiveTab('matrix')}
              title={t.adminTabMatrix}
            >
              <span>🗓️ <span className="admin-hide-collapsed">{t.adminTabMatrix}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{todayOccupancy}%</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setActiveTab('bookings')}
              title={t.adminTabBookings}
            >
              <span>📅 <span className="admin-hide-collapsed">{t.adminTabBookings}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{activeBookings.length}</span>
            </button>

            <div className="admin-nav-group-label admin-hide-collapsed">Staff & Catalog</div>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'barbers' ? 'active' : ''}`}
              onClick={() => setActiveTab('barbers')}
              title={t.adminTabBarbers}
            >
              <span>💈 <span className="admin-hide-collapsed">{t.adminTabBarbers}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{barbers.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
              title={t.adminTabMenu}
            >
              <span>✂️ <span className="admin-hide-collapsed">{t.adminTabMenu}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{hairstyles.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'clients' ? 'active' : ''}`}
              onClick={() => setActiveTab('clients')}
              title={t.adminTabClients}
            >
              <span>👥 <span className="admin-hide-collapsed">{t.adminTabClients}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{clientsCrm.length}</span>
            </button>

            <div className="admin-nav-group-label admin-hide-collapsed">System</div>
            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'audit' ? 'active' : ''}`}
              onClick={() => setActiveTab('audit')}
              title={t.adminTabAudit}
            >
              <span>🛡️ <span className="admin-hide-collapsed">{t.adminTabAudit}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">{auditLogs.length}</span>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === 'telegram' ? 'active' : ''}`}
              onClick={() => setActiveTab('telegram')}
              title={t.adminTabTelegram}
            >
              <span>✈️ <span className="admin-hide-collapsed">{t.adminTabTelegram}</span></span>
              <span className="admin-nav-badge admin-hide-collapsed">
                {telegramConfig?.enabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onBackToSite}>
            ← <span className="admin-hide-collapsed">{t.adminBackSite}</span>
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
            ⏻ <span className="admin-hide-collapsed">{t.adminLogout}</span>
          </button>
        </div>
      </aside>

      {/* MAIN ADMIN WORKSPACE */}
      <main className="admin-main">
        {/* TOP COMMAND BAR */}
        <div className="admin-topbar">
          <div className="search-box" style={{ maxWidth: 380 }}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder={t.adminQuickSearch}
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setWalkInForm((p) => ({ ...p, date: matrixDate }));
                setWalkInModal(true);
              }}
            >
              {t.adminAddWalkIn}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={exportBookingsCsv}
            >
              ⬇ {t.adminExportCsv}
            </button>
            <span className="barber-exp-pill">
              🟢 Super Admin (0000)
            </span>
          </div>
        </div>

        {/* 6 KPI CARDS */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminRevenueTotal}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4, fontSize: '1.35rem' }}>
              {fmtMoney(projectedRevenue)} {t.currency}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminStatsBookings}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {activeBookings.length} / {validBookings.length}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminOccupancy}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {todayOccupancy}%
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminStatsBarbers}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {barbers.filter((b) => !b.offDuty).length} / {barbers.length}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminStatsDiplomas}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              {totalDiplomas}
            </div>
          </div>
          <div className="admin-stat-card">
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {t.adminAvgRating}
            </div>
            <div className="hero-stat-val" style={{ marginTop: 4 }}>
              ★ {avgRating}
            </div>
          </div>
        </div>

        {/* ================= 1. OVERVIEW & ANALYTICS ================= */}
        {activeTab === 'overview' && (
          <div>
            <div className="admin-charts-grid">
              <div className="admin-panel-card">
                <h3 className="modal-title" style={{ fontSize: '1.1rem' }}>
                  {t.adminRevenueByBarber}
                </h3>
                <div className="bar-chart-list">
                  {barberStats.map((b) => {
                    const pct = Math.round((b.revenue / maxBarberRevenue) * 100);
                    return (
                      <div key={b.id} className="bar-chart-row">
                        <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {b.name}
                        </span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${Math.max(pct, 6)}%` }} />
                        </div>
                        <span style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.8rem' }}>
                          {fmtMoney(b.revenue)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="admin-panel-card">
                <h3 className="modal-title" style={{ fontSize: '1.1rem' }}>
                  {t.adminCategoryDemand}
                </h3>
                <div className="bar-chart-list">
                  {categoryDemand.map((row) => (
                    <div key={row.cat} className="bar-chart-row">
                      <span style={{ fontWeight: 600 }}>
                        {catLabelMap[row.cat] || row.cat}
                      </span>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.max(row.pct, 8)}%` }} />
                      </div>
                      <span style={{ textAlign: 'right', fontWeight: 700 }}>
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.tableBarber}</th>
                    <th>{t.yearsExp}</th>
                    <th>{t.diplomasCount}</th>
                    <th>{t.adminStatsBookings}</th>
                    <th>{t.adminRevenueTotal}</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {barberStats.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={getBarberPhoto(b)}
                            alt={b.name}
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 10,
                              objectFit: 'cover',
                              objectPosition: 'center 20%',
                            }}
                          />
                          <div>
                            <strong>{b.name}</strong>
                            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              {b.role[lang] || b.role.uz}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="barber-exp-pill">
                          {b.experienceYears} {t.yearsExp}
                        </span>
                      </td>
                      <td>{b.diplomas.length}</td>
                      <td>{b.bookingCount}</td>
                      <td>
                        <strong>{fmtMoney(b.revenue)} {t.currency}</strong>
                      </td>
                      <td>
                        <span
                          className="barber-exp-pill"
                          style={
                            b.offDuty
                              ? { background: 'var(--danger-soft)', color: 'var(--danger)' }
                              : { background: 'var(--success-soft)', color: 'var(--success)' }
                          }
                        >
                          {b.offDuty ? t.adminShiftOff : t.adminShiftActive}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 2. 7x12 LIVE SCHEDULE MATRIX ================= */}
        {activeTab === 'matrix' && (
          <div>
            <div className="schedule-toolbar">
              <div className="date-tabs">
                {dates.map((d, idx) => (
                  <button
                    key={d.iso}
                    type="button"
                    className={`date-tab ${matrixDate === d.iso ? 'active' : ''}`}
                    onClick={() => setMatrixDate(d.iso)}
                  >
                    {[t.today, t.tomorrow, t.dayAfter][idx]} ({d.iso.slice(5)})
                  </button>
                ))}
              </div>
              <div className="legend-row">
                <span className="legend-item">
                  <span className="status-dot dot-free" />
                  {t.legendFree}
                </span>
                <span className="legend-item">
                  <span className="status-dot dot-busy" />
                  {t.legendBooked}
                </span>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="matrix-table">
                <thead>
                  <tr>
                    <th style={{ minWidth: 150, textAlign: 'left' }}>{t.tableBarber}</th>
                    {TIME_SLOTS.map((slot) => (
                      <th key={slot}>{slot}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {barbers.map((barber) => (
                    <tr key={barber.id}>
                      <td style={{ textAlign: 'left', fontWeight: 700 }}>
                        {barber.name}
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                          {barber.offDuty ? t.adminShiftOff : `${barber.experienceYears} ${t.yearsExp}`}
                        </div>
                      </td>
                      {TIME_SLOTS.map((slot) => {
                        const found = bookings.find(
                          (b) =>
                            b.barberId === barber.id &&
                            b.date === matrixDate &&
                            b.time === slot &&
                            b.status !== 'cancelled'
                        );
                        if (found) {
                          return (
                            <td key={slot}>
                              <button
                                type="button"
                                className="matrix-slot booked"
                                title={`${found.clientName} (${found.clientPhone})`}
                                onClick={() =>
                                  onUpdateBookingStatus(
                                    found.id,
                                    found.status === 'confirmed'
                                      ? 'completed'
                                      : 'cancelled'
                                  )
                                }
                              >
                                {found.clientName.split(' ')[0]}
                              </button>
                            </td>
                          );
                        }
                        return (
                          <td key={slot}>
                            <button
                              type="button"
                              className="matrix-slot free"
                              onClick={() => {
                                setWalkInForm((p) => ({
                                  ...p,
                                  barberId: barber.id,
                                  date: matrixDate,
                                  time: slot,
                                }));
                                setWalkInModal(true);
                              }}
                            >
                              +
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 3. 7 BARBERS & DIPLOMA VAULT ================= */}
        {activeTab === 'barbers' && (
          <div>
            <div className="menu-controls">
              <h2 className="section-title">{t.adminTabBarbers}</h2>
              <div className="date-tabs">
                <button
                  type="button"
                  className={`date-tab ${barberSort === 'exp' ? 'active' : ''}`}
                  onClick={() => setBarberSort('exp')}
                >
                  {t.yearsExp} ↓
                </button>
                <button
                  type="button"
                  className={`date-tab ${barberSort === 'rating' ? 'active' : ''}`}
                  onClick={() => setBarberSort('rating')}
                >
                  ★ Rating ↓
                </button>
                <button
                  type="button"
                  className={`date-tab ${barberSort === 'bookings' ? 'active' : ''}`}
                  onClick={() => setBarberSort('bookings')}
                >
                  {t.adminStatsBookings} ↓
                </button>
              </div>
            </div>

            <div className="admin-barber-grid">
              {sortedBarbers.map((barber) => (
                <article key={barber.id} className="admin-barber-card">
                  <div className="barber-card-top">
                    <div className="barber-identity">
                      <div className="barber-avatar">
                        <img
                          src={getBarberPhoto(barber)}
                          alt={barber.name}
                          className="barber-avatar-img"
                          loading="lazy"
                        />
                      </div>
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

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${barber.offDuty ? 'btn-danger' : 'btn-success'}`}
                      onClick={() =>
                        onUpdateBarber(barber.id, { offDuty: !barber.offDuty })
                      }
                    >
                      {barber.offDuty ? t.adminShiftOff : t.adminShiftActive}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingBarber(barber);
                        setBarberForm({
                          name: barber.name,
                          experienceYears: barber.experienceYears,
                          rating: barber.rating,
                          phone: barber.phone,
                          specialty: barber.specialty[lang] || barber.specialty.uz,
                          bio: barber.bio[lang] || barber.bio.uz,
                        });
                      }}
                    >
                      ✎ {t.adminEditBarber}
                    </button>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {barber.bio[lang] || barber.bio.uz}
                  </p>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div>🎯 {barber.specialty[lang] || barber.specialty.uz}</div>
                    <div style={{ marginTop: 4 }}>
                      📞 {barber.phone} • ★ {barber.rating} • 💰 {fmtMoney(barber.revenue)} {t.currency}
                    </div>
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
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.83rem' }}>{dip.title}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            {dip.academy} • {dip.year} • ID: {dip.credentialId}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => setSelectedDiploma({ barber, dip })}
                          >
                            {t.viewDiploma}
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            title={t.adminDeleteDiploma}
                            onClick={() => onDeleteDiploma(barber.id, dip.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ================= 4. BOOKINGS & ORDERS CRM ================= */}
        {activeTab === 'bookings' && (
          <div>
            <div className="menu-controls">
              <div className="category-pills">
                {['all', 'confirmed', 'completed', 'cancelled'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`cat-pill ${bookingStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setBookingStatusFilter(st)}
                  >
                    {st === 'all'
                      ? 'All'
                      : st === 'confirmed'
                      ? t.statusConfirmed
                      : st === 'completed'
                      ? t.statusCompleted
                      : t.cancelBooking}
                  </button>
                ))}
              </div>

              <select
                className="form-control"
                style={{ maxWidth: 220 }}
                value={bookingBarberFilter}
                onChange={(e) => setBookingBarberFilter(e.target.value)}
              >
                <option value="all">{t.tableBarber}: All</option>
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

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
                  {filteredBookings.map((bk) => (
                    <tr key={bk.id}>
                      <td>
                        <strong>{bk.clientName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {bk.clientPhone}
                        </div>
                      </td>
                      <td>{barberMap.get(bk.barberId)?.name || bk.barberId}</td>
                      <td>
                        {styleMap.get(bk.styleId)?.name || `#${bk.styleId}`}
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {fmtMoney(styleMap.get(bk.styleId)?.price || 0)} {t.currency}
                        </div>
                      </td>
                      <td>
                        {bk.date} • <strong>{bk.time}</strong>
                      </td>
                      <td>
                        <span
                          className="barber-exp-pill"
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
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {bk.status === 'confirmed' && (
                            <>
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
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => onDeleteBooking(bk.id)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 5. 50 HAIRSTYLES CATALOG & PRICING ================= */}
        {activeTab === 'menu' && (
          <div>
            <div className="menu-controls">
              <div className="category-pills">
                {['all', 'trend2026', 'fade', 'classic', 'textured', 'buzz', 'medium', 'beard'].map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-pill ${menuCatFilter === cat ? 'active' : ''}`}
                      onClick={() => setMenuCatFilter(cat)}
                    >
                      {cat === 'all'
                        ? 'All'
                        : cat === 'trend2026'
                        ? t.catTrend2026
                        : catLabelMap[cat]}
                    </button>
                  )
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onBulkAdjustPrices(1.1)}
                >
                  {t.adminBulkPriceUp}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onBulkAdjustPrices(0.9)}
                >
                  {t.adminBulkPriceDown}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setNewStyleModal(true)}
                >
                  {t.adminAddStyle}
                </button>
              </div>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Photo</th>
                    <th>{t.tableStyle}</th>
                    <th>Price ({t.currency})</th>
                    <th>{t.toggleTrend}</th>
                    <th>{t.adminMenuStatus}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStyles.map((st) => (
                    <tr key={st.id}>
                      <td>#{String(st.id).padStart(2, '0')}</td>
                      <td>
                        <img
                          src={getHairstylePhoto(st)}
                          alt={st.name}
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 8,
                            objectFit: 'cover',
                            objectPosition: 'center 20%',
                          }}
                        />
                      </td>
                      <td>
                        <strong>{st.name}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {catLabelMap[st.category] || st.category} • {st.duration} {t.durationMin}
                        </div>
                      </td>
                      <td>
                        <input
                          type="number"
                          step="5000"
                          className="inline-price-input"
                          value={st.price}
                          onChange={(e) =>
                            onUpdateStylePrice(st.id, Number(e.target.value) || 0)
                          }
                        />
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

        {/* ================= 6. CLIENTS CRM DIRECTORY ================= */}
        {activeTab === 'clients' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {t.adminTabClients} ({clientsCrm.length})
            </h2>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t.tableClient}</th>
                    <th>{t.clientPhone}</th>
                    <th>{t.adminClientVisits}</th>
                    <th>{t.adminClientSpent}</th>
                    <th>{t.adminClientFavBarber}</th>
                    <th>Last Date</th>
                  </tr>
                </thead>
                <tbody>
                  {clientsCrm.map((c) => (
                    <tr key={`${c.name}-${c.phone}`}>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.phone}</td>
                      <td><span className="barber-exp-pill">{c.visits}</span></td>
                      <td><strong>{fmtMoney(c.spent)} {t.currency}</strong></td>
                      <td>{c.favBarber}</td>
                      <td>{c.lastDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= 7. AUDIT ACTIVITY LOG ================= */}
        {activeTab === 'audit' && (
          <div>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              {t.adminTabAudit}
            </h2>
            {auditLogs.length === 0 ? (
              <div className="admin-panel-card">{t.adminAuditEmpty}</div>
            ) : (
              <div className="audit-timeline">
                {auditLogs.map((log) => (
                  <div key={log.id} className="audit-item">
                    <span>🛡️ {log.action}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {log.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= 8. TELEGRAM BOT & SYSTEM BACKUP ================= */}
        {activeTab === 'telegram' && (
          <div style={{ maxWidth: 660 }}>
            <h2 className="section-title" style={{ marginBottom: 8 }}>
              {t.telegramTitle}
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.5 }}>
              {t.telegramDesc}
            </p>

            {tgStatus && (
              <div className={tgStatus.type === 'error' ? 'alert-error' : 'alert-success'}>
                {tgStatus.message}
              </div>
            )}

            <form
              className="admin-barber-card"
              style={{ marginBottom: 20 }}
              onSubmit={(e) => {
                e.preventDefault();
                onSaveTelegramConfig(tgForm);
                onLogAudit('Updated Telegram Bot configuration');
                setTgStatus({ type: 'success', message: t.telegramSavedMsg });
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 600, fontSize: '0.92rem' }}>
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
                  placeholder="8231522120"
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
                      onLogAudit('Sent Telegram test message');
                      setTgStatus({ type: 'success', message: t.telegramTestSuccess });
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

            <div className="admin-panel-card" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={exportJsonBackup}>
                💾 {t.adminExportBackup}
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={onResetDemoData}>
                ↺ {t.adminResetDemo}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* DIPLOMA CERTIFICATE MODAL */}
      {selectedDiploma && (
        <div className="modal-backdrop" onClick={() => setSelectedDiploma(null)} role="dialog" aria-modal="true">
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.diplomaVerifyTitle}</h3>
              <button type="button" className="icon-btn" onClick={() => setSelectedDiploma(null)}>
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
              <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', fontSize: '0.84rem' }}>
                <span className="meta-chip">📅 {selectedDiploma.dip.year}</span>
                <span className="meta-chip">🏅 {selectedDiploma.dip.level}</span>
                <span className="meta-chip">🔖 {selectedDiploma.dip.credentialId}</span>
                <span className="meta-chip" style={{ color: 'var(--success)' }}>✔ Verified Authentic</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD DIPLOMA MODAL */}
      {addingDiplomaFor && (
        <div className="modal-backdrop" onClick={() => setAddingDiplomaFor(null)} role="dialog" aria-modal="true">
          <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.addDiploma} — {addingDiplomaFor.name}</h3>
              <button type="button" className="icon-btn" onClick={() => setAddingDiplomaFor(null)}>✕</button>
            </div>
            <form onSubmit={handleDiplomaSubmit}>
              <div className="form-field">
                <label className="form-label">{t.diplomaName}</label>
                <input
                  type="text"
                  className="form-control"
                  value={diplomaForm.title}
                  onChange={(e) => setDiplomaForm((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">{t.diplomaAcademy}</label>
                <input
                  type="text"
                  className="form-control"
                  value={diplomaForm.academy}
                  onChange={(e) => setDiplomaForm((p) => ({ ...p, academy: e.target.value }))}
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
                    onChange={(e) => setDiplomaForm((p) => ({ ...p, year: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t.diplomaCode}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={diplomaForm.credentialId}
                    onChange={(e) => setDiplomaForm((p) => ({ ...p, credentialId: e.target.value }))}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setAddingDiplomaFor(null)}>{t.close}</button>
                <button type="submit" className="btn btn-primary">{t.saveDiploma}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BARBER MODAL */}
      {editingBarber && barberForm && (
        <div className="modal-backdrop" onClick={() => setEditingBarber(null)} role="dialog" aria-modal="true">
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.adminEditBarber} — {editingBarber.name}</h3>
              <button type="button" className="icon-btn" onClick={() => setEditingBarber(null)}>✕</button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateBarber(editingBarber.id, {
                  name: barberForm.name,
                  experienceYears: Number(barberForm.experienceYears) || 1,
                  rating: Number(barberForm.rating) || 4.9,
                  phone: barberForm.phone,
                  specialty: { ...editingBarber.specialty, [lang]: barberForm.specialty },
                  bio: { ...editingBarber.bio, [lang]: barberForm.bio },
                });
                setEditingBarber(null);
              }}
            >
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">{t.tableBarber}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={barberForm.name}
                    onChange={(e) => setBarberForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t.clientPhone}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={barberForm.phone}
                    onChange={(e) => setBarberForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t.yearsExp}</label>
                  <input
                    type="number"
                    className="form-control"
                    value={barberForm.experienceYears}
                    onChange={(e) => setBarberForm((p) => ({ ...p, experienceYears: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Rating</label>
                  <input
                    type="number"
                    step="0.01"
                    max="5"
                    className="form-control"
                    value={barberForm.rating}
                    onChange={(e) => setBarberForm((p) => ({ ...p, rating: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Specialty</label>
                <input
                  type="text"
                  className="form-control"
                  value={barberForm.specialty}
                  onChange={(e) => setBarberForm((p) => ({ ...p, specialty: e.target.value }))}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Bio</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={barberForm.bio}
                  onChange={(e) => setBarberForm((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setEditingBarber(null)}>{t.close}</button>
                <button type="submit" className="btn btn-primary">{t.saveDiploma}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WALK-IN BOOKING MODAL */}
      {walkInModal && (
        <div className="modal-backdrop" onClick={() => setWalkInModal(null)} role="dialog" aria-modal="true">
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.adminAddWalkIn}</h3>
              <button type="button" className="icon-btn" onClick={() => setWalkInModal(null)}>✕</button>
            </div>
            <form onSubmit={handleWalkInSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">{t.selectBarber}</label>
                  <select
                    className="form-control"
                    value={walkInForm.barberId}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, barberId: e.target.value }))}
                  >
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">{t.selectStyle}</label>
                  <select
                    className="form-control"
                    value={walkInForm.styleId}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, styleId: Number(e.target.value) }))}
                  >
                    {hairstyles.map((s) => (
                      <option key={s.id} value={s.id}>#{s.id} {s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">{t.selectDate}</label>
                  <select
                    className="form-control"
                    value={walkInForm.date}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, date: e.target.value }))}
                  >
                    {dates.map((d) => (
                      <option key={d.iso} value={d.iso}>{d.iso}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">{t.selectTime}</label>
                  <select
                    className="form-control"
                    value={walkInForm.time}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, time: e.target.value }))}
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">{t.clientName}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={walkInForm.clientName}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, clientName: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">{t.clientPhone}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={walkInForm.clientPhone}
                    onChange={(e) => setWalkInForm((p) => ({ ...p, clientPhone: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setWalkInModal(null)}>{t.close}</button>
                <button type="submit" className="btn btn-primary">{t.confirmBooking}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW HAIRSTYLE MODAL */}
      {newStyleModal && (
        <div className="modal-backdrop" onClick={() => setNewStyleModal(false)} role="dialog" aria-modal="true">
          <div className="modal-card modal-card-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{t.adminAddStyle}</h3>
              <button type="button" className="icon-btn" onClick={() => setNewStyleModal(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateStyle}>
              <div className="form-field">
                <label className="form-label">{t.tableStyle}</label>
                <input
                  type="text"
                  className="form-control"
                  value={newStyleForm.name}
                  onChange={(e) => setNewStyleForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={newStyleForm.category}
                    onChange={(e) => setNewStyleForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {['fade', 'textured', 'classic', 'buzz', 'medium', 'beard'].map((c) => (
                      <option key={c} value={c}>{catLabelMap[c]}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Price ({t.currency})</label>
                  <input
                    type="number"
                    className="form-control"
                    value={newStyleForm.price}
                    onChange={(e) => setNewStyleForm((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-control"
                  value={newStyleForm.description}
                  onChange={(e) => setNewStyleForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-outline" onClick={() => setNewStyleModal(false)}>{t.close}</button>
                <button type="submit" className="btn btn-primary">{t.saveDiploma}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
