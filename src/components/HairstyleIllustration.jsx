export function HairstyleIllustration({ silhouette = 'crop', size = 104 }) {
  const hairFill = 'currentColor';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      style={{ color: 'var(--text-primary)' }}
    >
      {/* Subtle circular backdrop */}
      <circle
        cx="60"
        cy="60"
        r="52"
        fill="var(--bg-card)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />
      {/* Neck & shoulders */}
      <path
        d="M42 98 C44 86, 48 84, 52 84 L68 84 C72 84, 76 86, 78 98"
        stroke="var(--text-muted)"
        strokeWidth="2"
        strokeLinecap="round"
        fill="var(--bg-secondary)"
      />
      {/* Face silhouette */}
      <path
        d="M42 46 C42 32, 78 32, 78 46 L77 62 C76 76, 68 84, 60 84 C52 84, 44 76, 43 62 Z"
        fill="var(--bg-primary)"
        stroke="var(--text-secondary)"
        strokeWidth="2"
      />

      {/* Silhouette hair variations */}
      {silhouette === 'crop' && (
        <path
          d="M39 50 C38 30, 50 22, 62 22 C74 22, 82 31, 81 48 L77 45 C75 37, 47 36, 43 46 Z"
          fill={hairFill}
        />
      )}

      {silhouette === 'fade' && (
        <>
          <path
            d="M41 46 C41 28, 52 22, 62 22 C74 22, 80 30, 79 44 C73 36, 48 37, 41 46 Z"
            fill={hairFill}
          />
          <path
            d="M41 47 L43 57 M79 45 L77 56"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeDasharray="2 3"
          />
        </>
      )}

      {silhouette === 'pomp' && (
        <path
          d="M40 48 C37 28, 49 16, 66 17 C79 18, 84 29, 80 46 C76 36, 66 32, 54 35 C47 37, 43 42, 40 48 Z"
          fill={hairFill}
        />
      )}

      {silhouette === 'slick' && (
        <path
          d="M40 49 C38 29, 49 20, 63 20 C75 20, 82 30, 80 48 C76 35, 65 31, 51 35 C45 37, 42 42, 40 49 Z"
          fill={hairFill}
        />
      )}

      {silhouette === 'buzz' && (
        <path
          d="M42 45 C42 29, 78 29, 78 45 C72 37, 48 37, 42 45 Z"
          fill={hairFill}
          opacity="0.85"
        />
      )}

      {silhouette === 'curly' && (
        <path
          d="M38 47 C34 38, 39 27, 47 25 C50 18, 63 17, 68 23 C77 22, 85 32, 81 45 C75 37, 45 37, 38 47 Z"
          fill={hairFill}
        />
      )}

      {silhouette === 'mullet' && (
        <>
          <path
            d="M38 52 C36 29, 49 21, 61 21 C74 21, 83 31, 82 54 L83 78 L75 74 L76 46 C70 36, 49 36, 44 47 L43 74 L37 77 Z"
            fill={hairFill}
          />
        </>
      )}

      {silhouette === 'medium' && (
        <path
          d="M37 56 C35 30, 48 19, 60 19 C73 19, 85 30, 83 56 L82 72 L75 68 L76 45 C68 37, 62 39, 60 44 C58 39, 51 37, 44 45 L45 68 L38 72 Z"
          fill={hairFill}
        />
      )}

      {silhouette === 'beard' && (
        <>
          <path
            d="M40 46 C40 28, 50 22, 60 22 C72 22, 80 30, 80 46 C74 37, 46 37, 40 46 Z"
            fill={hairFill}
          />
          <path
            d="M43 60 C44 76, 52 86, 60 86 C68 86, 76 76, 77 60 L74 63 C72 72, 66 78, 60 78 C54 78, 48 72, 46 63 Z"
            fill={hairFill}
          />
          <path
            d="M52 67 Q60 63 68 67"
            stroke="var(--accent)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Minimal razor / scissors accent dot */}
      <circle cx="92" cy="28" r="4" fill="var(--accent)" />
    </svg>
  );
}
