// Дед Мороз с оленями летит через экран (скорость — animation в globals.css, .santa)
export default function Santa() {
  return (
    <div className="santa" aria-hidden="true">
      <svg viewBox="0 0 190 75">
        <defs>
          <g id="r">
            <ellipse cx="22" cy="40" rx="15" ry="8" fill="#8a5a2b" />
            <path d="M34 36l8-10" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
            <circle cx="45" cy="25" r="6.5" fill="#9b6a38" />
            <path d="M43 20l-3-9m3 4l-5-1m10 2l3-9m-3 4l5-1" stroke="#d9b27c" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M12 46l-3 12M18 47l-1 12M27 47l2 12M33 45l4 11" stroke="#6b4423" strokeWidth="3" strokeLinecap="round" />
          </g>
        </defs>
        <path d="M60 44Q90 50 112 42T150 42" stroke="#ffd36b" strokeWidth="1.5" fill="none" />
        <path d="M2 38h66q8 0 5 9-6 14-26 14H14Q0 60 2 38z" fill="#d6283f" />
        <path d="M0 66q40 8 76 0q8-3 8-10" stroke="#ffd36b" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="8" cy="36" r="9" fill="#8a5a2b" />
        <circle cx="30" cy="32" r="13" fill="#e6222f" />
        <circle cx="30" cy="26" r="6" fill="#ffd9b8" />
        <path d="M24 28q6 12 12 0z" fill="#fff" />
        <path d="M23 22q7-16 17-6l-3 7z" fill="#e6222f" />
        <rect x="23" y="21" width="14" height="4" rx="2" fill="#fff" />
        <circle cx="40" cy="16" r="3" fill="#fff" />
        <use href="#r" x="85" />
        <use href="#r" x="125" y="2" />
        <circle cx="176" cy="29" r="3.2" fill="#ff2d2d">
          <animate attributeName="opacity" values="1;.4;1" dur="1s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
}
