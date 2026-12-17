import { useEffect, useMemo, useState } from 'react';
import './App.css';
import { AdminLoginModal } from './components/AdminLoginModal.jsx';
import { AdminPanel } from './components/AdminPanel.jsx';
import { BarberSchedule } from './components/BarberSchedule.jsx';
import { BookingModal } from './components/BookingModal.jsx';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { ProductCard } from './components/ProductCard.jsx';
import {
  INITIAL_BARBERS,
  createInitialBookings,
  getUpcomingDates,
} from './data/barbers.js';
import {
  HAIRSTYLE_CATEGORIES,
  INITIAL_HAIRSTYLES,
  getHairstylePhoto,
} from './data/hairstyles.js';
import { TRANSLATIONS } from './data/translations.js';
import {
  getDefaultTelegramConfig,
  sendBookingToTelegram,
} from './services/telegram.js';

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [lang, setLang] = useState(() => loadStored('barber_lang', 'uz'));
  const [theme, setTheme] = useState(() => loadStored('barber_theme', 'dark'));
  const [barbers, setBarbers] = useState(() =>
    loadStored('barber_staff_v1', INITIAL_BARBERS)
  );
  const [hairstyles, setHairstyles] = useState(() =>
    loadStored('barber_styles_v2', INITIAL_HAIRSTYLES)
  );
  const [bookings, setBookings] = useState(() =>
    loadStored('barber_bookings_v1', createInitialBookings())
  );
  const [auditLogs, setAuditLogs] = useState(() =>
    loadStored('barber_audit_v1', [
      {
        id: 'log-init',
        action: 'System initialized: 7 barbers, 50 men’s hairstyles active',
        time: new Date().toLocaleTimeString(),
      },
    ])
  );
  const [telegramConfig, setTelegramConfig] = useState(() => {
    const defaults = getDefaultTelegramConfig();
    const stored = loadStored('barber_telegram_v1', defaults);
    return {
      ...defaults,
      ...stored,
      botToken: stored?.botToken || defaults.botToken,
      chatId: stored?.chatId || defaults.chatId,
      enabled:
        typeof stored?.enabled === 'boolean' && stored?.botToken
          ? stored.enabled
          : defaults.enabled,
    };
  });

  const [activeView, setActiveView] = useState('site'); // 'site' | 'admin'
  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [selectedDate, setSelectedDate] = useState(() => getUpcomingDates()[0].iso);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredTrendIdx, setFeaturedTrendIdx] = useState(0);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.uz;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('barber_theme', JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('barber_lang', JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('barber_staff_v1', JSON.stringify(barbers));
  }, [barbers]);

  useEffect(() => {
    localStorage.setItem('barber_styles_v2', JSON.stringify(hairstyles));
  }, [hairstyles]);

  useEffect(() => {
    localStorage.setItem('barber_bookings_v1', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('barber_audit_v1', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('barber_telegram_v1', JSON.stringify(telegramConfig));
  }, [telegramConfig]);

  const top2026Styles = useMemo(() => {
    const ranked = hairstyles
      .filter((h) => !h.hidden && h.isTrend2026)
      .sort((a, b) => (a.rank2026 || 99) - (b.rank2026 || 99));
    return ranked.slice(0, 3);
  }, [hairstyles]);

  const heroFeaturedStyle =
    top2026Styles[featuredTrendIdx] || hairstyles[0];

  const visibleHairstyles = useMemo(() => {
    return hairstyles.filter((item) => {
      if (item.hidden) return false;
      if (activeCategory === 'trend2026' && !item.isTrend2026) return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'trend2026' &&
        item.category !== activeCategory
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const desc = (item.description[lang] || '').toLowerCase();
        return item.name.toLowerCase().includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [hairstyles, activeCategory, searchQuery, lang]);

  const handleNavigate = (target) => {
    if (target === 'admin') {
      if (isAdminAuthed) {
        setActiveView('admin');
      } else {
        setShowAdminLogin(true);
      }
      return;
    }

    setActiveView('site');
    if (target !== 'home') {
      setTimeout(() => {
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenBooking = (prefill = {}) => {
    setBookingPrefill(prefill);
    setBookingModalOpen(true);
  };

  const logAudit = (action) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        action,
        time: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 49),
    ]);
  };

  const handleConfirmBooking = (newBooking) => {
    const created = {
      id: `bk-${Date.now()}`,
      ...newBooking,
      status: 'confirmed',
    };
    setBookings((prev) => [created, ...prev]);

    const barber = barbers.find((b) => b.id === newBooking.barberId);
    const style = hairstyles.find((h) => h.id === newBooking.styleId);
    logAudit(
      `Booking created: ${created.clientName} → ${barber?.name || newBooking.barberId} (${created.date} ${created.time})`
    );
    void sendBookingToTelegram({
      config: telegramConfig,
      booking: created,
      barberName: barber?.name || newBooking.barberId,
      styleName: style?.name || `#${newBooking.styleId}`,
      stylePrice: style?.price || 0,
    });
  };

  const handleUpdateBookingStatus = (bookingId, status) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    logAudit(`Booking ${bookingId} status updated → ${status}`);
  };

  const handleDeleteBooking = (bookingId) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    logAudit(`Deleted booking ${bookingId}`);
  };

  const handleUpdateBarber = (barberId, updates) => {
    setBarbers((prev) =>
      prev.map((b) => (b.id === barberId ? { ...b, ...updates } : b))
    );
    logAudit(`Updated barber profile (${barberId})`);
  };

  const handleAddDiploma = (barberId, diploma) => {
    setBarbers((prev) =>
      prev.map((b) =>
        b.id === barberId ? { ...b, diplomas: [...b.diplomas, diploma] } : b
      )
    );
    logAudit(`Added diploma "${diploma.title}" to barber ${barberId}`);
  };

  const handleDeleteDiploma = (barberId, diplomaId) => {
    setBarbers((prev) =>
      prev.map((b) =>
        b.id === barberId
          ? { ...b, diplomas: b.diplomas.filter((d) => d.id !== diplomaId) }
          : b
      )
    );
    logAudit(`Removed diploma ${diplomaId} from barber ${barberId}`);
  };

  const handleAddHairstyle = (newStyle) => {
    const nextId =
      hairstyles.reduce((max, h) => Math.max(max, h.id), 0) + 1;
    const created = {
      id: nextId,
      ...newStyle,
      image: getHairstylePhoto({ id: nextId, silhouette: newStyle.silhouette }),
    };
    setHairstyles((prev) => [created, ...prev]);
    logAudit(`Added new hairstyle #${nextId}: ${created.name}`);
  };

  const handleUpdateStylePrice = (styleId, price) => {
    setHairstyles((prev) =>
      prev.map((s) => (s.id === styleId ? { ...s, price } : s))
    );
  };

  const handleBulkAdjustPrices = (multiplier) => {
    setHairstyles((prev) =>
      prev.map((s) => ({
        ...s,
        price: Math.round((s.price * multiplier) / 5000) * 5000,
      }))
    );
    logAudit(`Bulk adjusted all 50 hairstyle prices (×${multiplier})`);
  };

  const handleToggleStyleTrend = (styleId) => {
    setHairstyles((prev) =>
      prev.map((s) =>
        s.id === styleId ? { ...s, isTrend2026: !s.isTrend2026 } : s
      )
    );
    logAudit(`Toggled 2026 trend flag for hairstyle #${styleId}`);
  };

  const handleToggleStyleActive = (styleId) => {
    setHairstyles((prev) =>
      prev.map((s) => (s.id === styleId ? { ...s, hidden: !s.hidden } : s))
    );
    logAudit(`Toggled visibility for hairstyle #${styleId}`);
  };

  const handleResetDemoData = () => {
    setBarbers(INITIAL_BARBERS);
    setHairstyles(INITIAL_HAIRSTYLES);
    setBookings(createInitialBookings());
    logAudit('Reset all barbers, hairstyles & bookings to factory defaults');
  };

  const categoryLabelMap = {
    all: t.allCategories,
    trend2026: t.catTrend2026,
    fade: t.catFade,
    classic: t.catClassic,
    textured: t.catTextured,
    buzz: t.catBuzz,
    medium: t.catMedium,
    beard: t.catBeard,
  };

  return (
    <div className="app-shell">
      <Header
        t={t}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking({ date: selectedDate })}
        isAdminAuthed={isAdminAuthed}
      />

      {activeView === 'admin' && isAdminAuthed ? (
        <AdminPanel
          barbers={barbers}
          onUpdateBarber={handleUpdateBarber}
          onAddDiploma={handleAddDiploma}
          onDeleteDiploma={handleDeleteDiploma}
          bookings={bookings}
          onAddBooking={handleConfirmBooking}
          onUpdateBookingStatus={handleUpdateBookingStatus}
          onDeleteBooking={handleDeleteBooking}
          hairstyles={hairstyles}
          onAddHairstyle={handleAddHairstyle}
          onUpdateStylePrice={handleUpdateStylePrice}
          onBulkAdjustPrices={handleBulkAdjustPrices}
          onToggleStyleTrend={handleToggleStyleTrend}
          onToggleStyleActive={handleToggleStyleActive}
          auditLogs={auditLogs}
          onLogAudit={logAudit}
          onResetDemoData={handleResetDemoData}
          telegramConfig={telegramConfig}
          onSaveTelegramConfig={setTelegramConfig}
          onBackToSite={() => setActiveView('site')}
          onLogout={() => {
            setIsAdminAuthed(false);
            setActiveView('site');
          }}
          lang={lang}
          t={t}
        />
      ) : (
        <>
          {/* HERO / ENTRANCE WITH 2026 MOST REQUESTED HAIRSTYLE */}
          <section className="hero-section">
            <div className="container hero-grid">
              <div>
                <div className="hero-eyebrow">✂️ {t.heroEyebrow}</div>
                <h1 className="hero-title">{t.heroTitle}</h1>
                <p className="hero-subtitle">{t.heroSubtitle}</p>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleNavigate('menu')}
                  >
                    {t.heroExploreMenu}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => handleNavigate('schedule')}
                  >
                    {t.heroCheckSchedule}
                  </button>
                </div>

                <div className="hero-stats">
                  <div className="hero-stat-card">
                    <div className="hero-stat-val">{barbers.length}</div>
                    <div className="hero-stat-label">{t.statBarbers}</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val">{hairstyles.filter((h) => !h.hidden).length}</div>
                    <div className="hero-stat-label">{t.statStyles}</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val">24/7</div>
                    <div className="hero-stat-label">{t.statLive}</div>
                  </div>
                </div>
              </div>

              {/* 2026 MOST REQUESTED HAIRSTYLE SHOWCASE */}
              {heroFeaturedStyle && (
                <div className="trend-2026-panel">
                  <div className="trend-2026-header">
                    <span className="trend-crown-badge">
                      👑 {t.trend2026Badge}
                    </span>
                    <span className="trend-demand-pill">
                      📈 {t.trend2026Demand}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--accent)',
                      marginBottom: 10,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {t.trend2026Title}
                  </p>

                  <div className="trend-feature-box">
                    <div className="trend-art-frame">
                      <img
                        src={getHairstylePhoto(heroFeaturedStyle)}
                        alt={heroFeaturedStyle.name}
                        className="trend-photo"
                      />
                    </div>
                    <div>
                      <h2 className="trend-feature-title">
                        {heroFeaturedStyle.name}
                      </h2>
                      <p className="trend-feature-desc">
                        {heroFeaturedStyle.description[lang] ||
                          heroFeaturedStyle.description.uz}
                      </p>
                      <div className="trend-feature-meta">
                        <span className="meta-chip">
                          {new Intl.NumberFormat('ru-RU').format(
                            heroFeaturedStyle.price
                          )}{' '}
                          {t.currency}
                        </span>
                        <span className="meta-chip">
                          ⏱ {heroFeaturedStyle.duration} {t.durationMin}
                        </span>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            handleOpenBooking({
                              styleId: heroFeaturedStyle.id,
                              date: selectedDate,
                            })
                          }
                        >
                          {t.bookThisStyle}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-muted)',
                      marginBottom: 8,
                    }}
                  >
                    {t.trendPickNote}
                  </div>
                  <div className="trend-mini-list">
                    {top2026Styles.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`trend-mini-item ${
                          featuredTrendIdx === idx ? 'active' : ''
                        }`}
                        onClick={() => setFeaturedTrendIdx(idx)}
                      >
                        <div className="trend-mini-rank">#{idx + 1} 2026</div>
                        <div className="trend-mini-name">{item.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* LIVE BARBER AVAILABILITY & SCHEDULE (7 BARBERS) */}
          <BarberSchedule
            barbers={barbers}
            bookings={bookings}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onBookSlot={(barberId, date, time) =>
              handleOpenBooking({ barberId, date, time })
            }
            lang={lang}
            t={t}
          />

          {/* 50 MEN'S HAIRSTYLES MENU */}
          <section id="menu" className="page-section">
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">{t.menuKicker}</div>
                  <h2 className="section-title">{t.menuTitle}</h2>
                  <p className="section-desc">{t.menuDesc}</p>
                </div>
              </div>

              <div className="menu-controls">
                <div className="category-pills">
                  {HAIRSTYLE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`cat-pill ${
                        activeCategory === cat ? 'active' : ''
                      }`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {categoryLabelMap[cat]}
                    </button>
                  ))}
                </div>

                <div className="search-box">
                  <span className="search-icon">🔍</span>
                  <input
                    type="text"
                    className="search-input"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {visibleHairstyles.length === 0 ? (
                <div
                  style={{
                    padding: 40,
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  {t.noResults}
                </div>
              ) : (
                <div className="products-grid">
                  {visibleHairstyles.map((styleItem) => (
                    <ProductCard
                      key={styleItem.id}
                      styleItem={styleItem}
                      lang={lang}
                      t={t}
                      onBookStyle={(styleId) =>
                        handleOpenBooking({ styleId, date: selectedDate })
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <Footer
            t={t}
            onNavigate={handleNavigate}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        </>
      )}

      {bookingModalOpen && (
        <BookingModal
          onClose={() => setBookingModalOpen(false)}
          barbers={barbers}
          hairstyles={hairstyles.filter((h) => !h.hidden)}
          bookings={bookings}
          initialSelection={bookingPrefill}
          onConfirmBooking={handleConfirmBooking}
          t={t}
        />
      )}

      <AdminLoginModal
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSuccess={() => {
          setIsAdminAuthed(true);
          setShowAdminLogin(false);
          setActiveView('admin');
        }}
        t={t}
      />
    </div>
  );
}

export default App;
