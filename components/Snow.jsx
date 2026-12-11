'use client';
import { useEffect, useRef } from 'react';

// Снег-пузырьки и конфетти. Конфетти запускается событием: window.dispatchEvent(new CustomEvent('burst', {detail: 90}))
export default function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext('2d');
    const rnd = (a, b) => a + Math.random() * (b - a);
    let W, H, F = [], C = [], FL = 'rgba(105,170,235,.5)', tm = 0, raf;
    const size = () => {
      W = innerWidth; H = innerHeight;
      // чёткость на iPhone: рисуем в реальном разрешении экрана (не больше 2x, чтобы не тормозило)
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      FL = getComputedStyle(document.documentElement).getPropertyValue('--fl').trim() || FL;
      const n = matchMedia('(prefers-reduced-motion:reduce)').matches ? 15 : Math.min(55, W / 14);
      F = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(2, 8), s: rnd(.3, 1), p: rnd(0, 6) }));
    };
    const burst = (e) => {
      const n = (e && e.detail) || 90, col = ['#e55a86', '#ffd36b', '#8ccfff', '#ffffff', '#b79bff'];
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(3, 10); C.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, w: rnd(4, 9), c: col[i % 5], l: 1 }); }
    };
    const loop = () => {
      tm += .015; cx.clearRect(0, 0, W, H); cx.fillStyle = FL;
      for (const f of F) { f.y += f.s; f.x += Math.sin(tm + f.p) * .5; if (f.y > H + 10) { f.y = -10; f.x = rnd(0, W); } cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.3); cx.fill(); }
      C = C.filter(p => p.l > 0);
      for (const p of C) { p.x += p.vx; p.y += p.vy; p.vy += .25; p.vx *= .99; p.l -= .011; cx.globalAlpha = Math.max(p.l, 0); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.w, p.w * .6); }
      cx.globalAlpha = 1; raf = requestAnimationFrame(loop);
    };
    size(); loop();
    addEventListener('resize', size); addEventListener('burst', burst);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('burst', burst); };
  }, []);
  return <canvas id="snow" ref={ref} />;
}
