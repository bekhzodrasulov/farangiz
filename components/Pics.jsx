// Котики-стикеры в SVG. Меняй цвета: f — цвет шерсти, e — закрытые глаза, s — полоски
function Cat({ x, f, e, s }) {
  return (
    <g transform={`translate(${x} 0)`} stroke="#6b4a3a" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="0" cy="106" rx="24" ry="22" fill={f} />
      <path d="M-30 44L-26 14L-8 30zM30 44L26 14L8 30z" fill={f} />
      <ellipse cx="0" cy="58" rx="34" ry="28" fill={f} />
      <path d="M-24 29L-22 22L-14 28zM24 29L22 22L14 28z" fill="#f6b8c6" stroke="none" />
      {e ? (
        <path d="M-18 56q5-7 10 0M8 56q5-7 10 0" fill="none" />
      ) : (
        <>
          <circle cx="-12" cy="56" r="3.2" fill="#3a2a22" stroke="none" />
          <circle cx="12" cy="56" r="3.2" fill="#3a2a22" stroke="none" />
        </>
      )}
      <circle cx="-22" cy="65" r="5" fill="#f9a3b8" stroke="none" opacity=".75" />
      <circle cx="22" cy="65" r="5" fill="#f9a3b8" stroke="none" opacity=".75" />
      <path d="M-4 65q4 4 8 0" fill="none" />
      {s && <path d="M-6 32v8M0 30v9M6 32v8" stroke="#b8702f" fill="none" />}
    </g>
  );
}
const Sv = ({ children }) => (
  <div className="pic">
    <svg viewBox="0 0 240 130" aria-hidden="true">{children}</svg>
  </div>
);
export const PicA = () => (
  <Sv><Cat x={70} f="#f0b36a" s /><Cat x={172} f="#fff" /><text x="106" y="90" fontSize="24">🌹</text></Sv>
);
export const PicB = () => (
  <Sv><Cat x={100} f="#f2c58c" e s /><Cat x={142} f="#fff" e /><text x="108" y="16" fontSize="22">💕</text></Sv>
);
export const PicC = () => (
  <Sv><Cat x={76} f="#aaa4aa" /><Cat x={164} f="#fff" /><text x="108" y="18" fontSize="20">❤️</text></Sv>
);
