import { useState } from 'react';
import { TIME_SLOTS, getBarberPhoto, getUpcomingDates } from '../data/barbers.js';
import { getHairstylePhoto } from '../data/hairstyles.js';

export function BookingModal({
  onClose,
  barbers,
  hairstyles,
  bookings,
  initialSelection,
  onConfirmBooking,
  t,
}) {
  const [dates] = useState(getUpcomingDates);
  const dateLabels = [t.today, t.tomorrow, t.dayAfter];

  const [styleId, setStyleId] = useState(initialSelection?.styleId || hairstyles[0]?.id || 1);
  const [barberId, setBarberId] = useState(initialSelection?.barberId || barbers[0]?.id || 'b1');
  const [date, setDate] = useState(initialSelection?.date || dates[0].iso);
  const [time, setTime] = useState(initialSelection?.time || '');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const bookedSlots = new Set(
    bookings
      .filter(
        (b) =>
          b.barberId === barberId && b.date === date && b.status !== 'cancelled'
      )
      .map((b) => b.time)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim() || !time || bookedSlots.has(time)) {
      setError(t.fillRequired);
      return;
    }

    onConfirmBooking({
      barberId,
      styleId: Number(styleId),
      date,
      time,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
    });

    setSuccess(true);
    setError('');
    setClientName('');
    setClientPhone('');
    setTimeout(() => {
      onClose();
    }, 1100);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{t.bookingTitle}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ✕
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{t.bookingSuccess}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="bk-style">
                {t.selectStyle}
              </label>
              <select
                id="bk-style"
                className="form-control"
                value={styleId}
                onChange={(e) => setStyleId(Number(e.target.value))}
              >
                {hairstyles.map((s) => (
                  <option key={s.id} value={s.id}>
                    #{String(s.id).padStart(2, '0')} — {s.name} ({new Intl.NumberFormat('ru-RU').format(s.price)} {t.currency})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="bk-barber">
                {t.selectBarber}
              </label>
              <select
                id="bk-barber"
                className="form-control"
                value={barberId}
                onChange={(e) => {
                  setBarberId(e.target.value);
                  setTime('');
                }}
              >
                {barbers.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.experienceYears} {t.yearsExp})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {(() => {
            const pickedBarber = barbers.find((b) => b.id === barberId);
            const pickedStyle = hairstyles.find((h) => h.id === Number(styleId));
            return (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  marginBottom: 14,
                  flexWrap: 'wrap',
                }}
              >
                {pickedStyle && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img
                      src={getHairstylePhoto(pickedStyle)}
                      alt={pickedStyle.name}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        objectFit: 'cover',
                        objectPosition: 'center 20%',
                      }}
                    />
                    <div style={{ fontSize: '0.82rem' }}>
                      <div style={{ fontWeight: 700 }}>{pickedStyle.name}</div>
                      <div style={{ color: 'var(--text-muted)' }}>
                        {new Intl.NumberFormat('ru-RU').format(pickedStyle.price)} {t.currency}
                      </div>
                    </div>
                  </div>
                )}
                {pickedBarber && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img
                      src={getBarberPhoto(pickedBarber)}
                      alt={pickedBarber.name}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        objectFit: 'cover',
                        objectPosition: 'center 18%',
                      }}
                    />
                    <div style={{ fontSize: '0.82rem' }}>
                      <div style={{ fontWeight: 700 }}>{pickedBarber.name}</div>
                      <div style={{ color: 'var(--accent)' }}>
                        {pickedBarber.experienceYears} {t.yearsExp} • ★ {pickedBarber.rating}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="form-field">
            <label className="form-label">{t.selectDate}</label>
            <div className="date-tabs">
              {dates.map((d, idx) => (
                <button
                  key={d.iso}
                  type="button"
                  className={`date-tab ${date === d.iso ? 'active' : ''}`}
                  onClick={() => {
                    setDate(d.iso);
                    setTime('');
                  }}
                >
                  {dateLabels[idx]} ({d.iso.slice(5)})
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">{t.selectTime}</label>
            <div className="slots-grid">
              {TIME_SLOTS.map((slot) => {
                const isBooked = bookedSlots.has(slot);
                const isSelected = time === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => setTime(slot)}
                    className={`slot-pill ${isBooked ? 'booked' : 'free'}`}
                    style={
                      isSelected
                        ? {
                            background: 'var(--accent)',
                            color: 'var(--accent-text)',
                            borderColor: 'var(--accent)',
                          }
                        : undefined
                    }
                  >
                    <span>{slot}</span>
                    <span className="slot-sub">
                      {isBooked ? t.slotBookedLabel : t.slotFreeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="bk-name">
                {t.clientName}
              </label>
              <input
                id="bk-name"
                type="text"
                className="form-control"
                placeholder={t.clientNamePlaceholder}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="bk-phone">
                {t.clientPhone}
              </label>
              <input
                id="bk-phone"
                type="tel"
                className="form-control"
                placeholder={t.clientPhonePlaceholder}
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              {t.close}
            </button>
            <button type="submit" className="btn btn-primary">
              {t.confirmBooking}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
