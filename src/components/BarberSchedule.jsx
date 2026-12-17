import { useState } from 'react';
import { TIME_SLOTS, getBarberPhoto, getUpcomingDates } from '../data/barbers.js';

function getCurrentHourSlot() {
  const nowHour = new Date().getHours();
  return nowHour >= 9 && nowHour <= 20
    ? `${String(nowHour).padStart(2, '0')}:00`
    : '14:00';
}

export function BarberSchedule({
  barbers,
  bookings,
  selectedDate,
  onSelectDate,
  onBookSlot,
  lang,
  t,
}) {
  const dates = getUpcomingDates();
  const dateLabels = [t.today, t.tomorrow, t.dayAfter];
  const [currentSlot] = useState(getCurrentHourSlot);

  return (
    <section id="schedule" className="page-section section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">{t.scheduleKicker}</div>
            <h2 className="section-title">{t.scheduleTitle}</h2>
            <p className="section-desc">{t.scheduleDesc}</p>
          </div>
        </div>

        <div className="schedule-toolbar">
          <div className="date-tabs" role="tablist" aria-label={t.selectDate}>
            {dates.map((d, idx) => (
              <button
                key={d.iso}
                type="button"
                className={`date-tab ${selectedDate === d.iso ? 'active' : ''}`}
                onClick={() => onSelectDate(d.iso)}
              >
                {dateLabels[idx]} ({d.iso.slice(5)})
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

        <div className="barbers-schedule-grid">
          {barbers.map((barber) => {
            const barberDayBookings = bookings.filter(
              (b) =>
                b.barberId === barber.id &&
                b.date === selectedDate &&
                b.status !== 'cancelled'
            );

            const bookedMap = new Map(
              barberDayBookings.map((b) => [b.time, b])
            );

            const isBusyNow = bookedMap.has(currentSlot);
            const nextFreeSlot = TIME_SLOTS.find((slot) => !bookedMap.has(slot));

            return (
              <article key={barber.id} className="barber-schedule-card">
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
                      <div style={{ fontSize: '0.74rem', color: 'var(--accent)', fontWeight: 600, marginTop: 2 }}>
                        ★ {barber.rating} • {barber.diplomas.length} {t.diplomasCount}
                      </div>
                    </div>
                  </div>
                  <span className="barber-exp-pill">
                    {barber.experienceYears} {t.yearsExp}
                  </span>
                </div>

                <div
                  className={`barber-live-banner ${
                    isBusyNow ? 'is-busy' : 'is-free'
                  }`}
                >
                  <span>
                    {isBusyNow ? `🔴 ${t.statusBusyNow}` : `🟢 ${t.statusFreeNow}`}
                  </span>
                  <span>
                    {nextFreeSlot
                      ? `${t.nextFree} ${nextFreeSlot}`
                      : t.noSlotsLeft}
                  </span>
                </div>

                <div className="slots-grid">
                  {TIME_SLOTS.map((slot) => {
                    const booking = bookedMap.get(slot);
                    if (booking) {
                      return (
                        <div
                          key={slot}
                          className="slot-pill booked"
                          title={`${slot} — ${booking.clientName}`}
                        >
                          <span>{slot}</span>
                          <span className="slot-sub">{t.slotBookedLabel}</span>
                        </div>
                      );
                    }
                    return (
                      <button
                        key={slot}
                        type="button"
                        className="slot-pill free"
                        onClick={() => onBookSlot(barber.id, selectedDate, slot)}
                      >
                        <span>{slot}</span>
                        <span className="slot-sub">{t.slotFreeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
