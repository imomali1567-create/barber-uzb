import { useState } from 'react';

export function Header({
  t,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  activeView,
  onNavigate,
  onOpenBooking,
  isAdminAuthed,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    onNavigate(sectionId);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <div
          className="brand-logo"
          onClick={() => handleNavClick('home')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleNavClick('home')}
        >
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" />
              <line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">IMPERIAL CUT</span>
            <span className="brand-sub">{t.brandSub}</span>
          </div>
        </div>

        <nav className={`header-nav ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
          <button
            type="button"
            className={`nav-link ${activeView === 'site' ? 'active' : ''}`}
            onClick={() => handleNavClick('home')}
          >
            {t.navHome}
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleNavClick('schedule')}
          >
            {t.navSchedule}
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => handleNavClick('menu')}
          >
            {t.navMenu}
          </button>
          <button
            type="button"
            className={`nav-link ${activeView === 'admin' ? 'active' : ''}`}
            onClick={() => handleNavClick('admin')}
          >
            {t.navAdmin} {isAdminAuthed ? '•' : ''}
          </button>
        </nav>

        <div className="header-controls">
          <div className="lang-switcher" role="group" aria-label="Language switcher">
            {['uz', 'ru', 'en'].map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-btn ${lang === code ? 'active' : ''}`}
                onClick={() => onChangeLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? t.lightMode : t.darkMode}
            aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
          >
            {theme === 'dark' ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenBooking()}>
            {t.bookNow}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
