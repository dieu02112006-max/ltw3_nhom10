import { useState } from 'react';

export default function FavoriteButton({ active, pending = false, disabled = false, onClick, label, className = '' }) {
  const [pulse, setPulse] = useState(false);
  return (
    <button
      type="button"
      className={`favorite-button ${className} ${active ? 'is-favorite' : ''} ${pulse ? 'favorite-pulse' : ''}`}
      aria-label={`${active ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'} ${label ?? ''}`.trim()}
      aria-pressed={active}
      aria-busy={pending}
      disabled={disabled || pending}
      onClick={() => { setPulse(true); onClick?.(); }}
    >
      <svg
        className="favorite-icon"
        viewBox="0 0 24 24"
        aria-hidden="true"
        onAnimationEnd={() => setPulse(false)}
      >
        <path d="M20.8 8.7c0 4.3-5.3 8.2-8.1 10.5a1.1 1.1 0 0 1-1.4 0C8.5 16.9 3.2 13 3.2 8.7a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />
      </svg>
    </button>
  );
}
