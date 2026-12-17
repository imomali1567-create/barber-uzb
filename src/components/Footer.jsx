export function Footer({ t, onNavigate, onOpenAdmin }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: 12 }}>
              <div className="brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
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
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              {t.footerAbout}
            </p>
          </div>

          <div>
            <h4 className="footer-title">{t.footerLinksTitle}</h4>
            <ul className="footer-list">
              <li>
                <button type="button" className="nav-link" style={{ padding: 0 }} onClick={() => onNavigate('home')}>
                  {t.navHome}
                </button>
              </li>
              <li>
                <button type="button" className="nav-link" style={{ padding: 0 }} onClick={() => onNavigate('schedule')}>
                  {t.navSchedule}
                </button>
              </li>
              <li>
                <button type="button" className="nav-link" style={{ padding: 0 }} onClick={() => onNavigate('menu')}>
                  {t.navMenu}
                </button>
              </li>
              <li>
                <button type="button" className="nav-link" style={{ padding: 0 }} onClick={onOpenAdmin}>
                  {t.navAdmin}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">{t.footerHoursTitle}</h4>
            <ul className="footer-list">
              <li>{t.footerHours}</li>
              <li>7 {t.statBarbers}</li>
              <li>50 {t.statStyles}</li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">{t.footerContactTitle}</h4>
            <ul className="footer-list">
              <li>{t.footerAddress}</li>
              <li>+998 71 200 20 26</li>
              <li>info@imperialcut.uz</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 IMPERIAL CUT Barbershop. {t.footerRights}</span>
          <span>UZ • RU • EN</span>
        </div>
      </div>
    </footer>
  );
}
