import { HairstyleIllustration } from './HairstyleIllustration.jsx';

export function ProductCard({ styleItem, lang, t, onBookStyle }) {
  const categoryLabels = {
    fade: t.catFade,
    classic: t.catClassic,
    textured: t.catTextured,
    buzz: t.catBuzz,
    medium: t.catMedium,
    beard: t.catBeard,
  };

  const formattedPrice = new Intl.NumberFormat('ru-RU').format(styleItem.price);

  return (
    <article className="product-card">
      <div className="product-card-visual">
        <span className="product-number">#{String(styleItem.id).padStart(2, '0')}</span>
        {styleItem.isTrend2026 && (
          <span className="product-trend-badge">
            {styleItem.rank2026 === 1 ? t.trend2026Badge : '2026 Trend'}
          </span>
        )}
        <HairstyleIllustration silhouette={styleItem.silhouette} size={102} />
      </div>

      <div className="product-card-body">
        <span className="product-cat-label">{categoryLabels[styleItem.category] || styleItem.category}</span>
        <h3 className="product-title">{styleItem.name}</h3>
        <p className="product-desc">{styleItem.description[lang] || styleItem.description.uz}</p>

        <div className="product-meta-row">
          <span>
            ⏱ {styleItem.duration} {t.durationMin}
          </span>
          <span>♂ Men Only</span>
        </div>
      </div>

      <div className="product-card-footer">
        <span className="product-price">
          {formattedPrice} {t.currency}
        </span>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onBookStyle(styleItem.id)}
        >
          {t.bookNow}
        </button>
      </div>
    </article>
  );
}
