'use client';
import { useEffect, useRef, useState } from 'react';
import { CFG } from '../lib/config';
import { T } from '../lib/i18n';
import { music, preloadMusic } from '../lib/music';
import { PicA, PicB, PicC } from './Pics';
import Snow from './Snow';
import Santa from './Santa';

// шаги: 0 вопрос, 1 «ты правда сказала да?», 2 дата, 3 еда, 4 занятие, 5 место, 6 итог
const KEYS = { 3: ['f', 'fl', 'ft', 'fp'], 4: ['a', 'al', 'at', 'ap'], 5: ['p', 'pl', 'pt', 'pp'] };
const LIST = { f: 'fl', a: 'al', p: 'pl' };
const MAXD = 5; // сколько раз «Нет» убегает
const rnd = (a, b) => a + Math.random() * (b - a);
const burst = (n) => window.dispatchEvent(new CustomEvent('burst', { detail: n }));
const p2 = (n) => String(n).padStart(2, '0');
// сегодняшняя дата по местному времени телефона (toISOString дал бы дату по UTC)
const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const storeKey = (prof) => 'winter-invite-v1-' + prof;

// волнистый край карточки (clip-path в долях размера элемента)
const WV = (() => {
  let d = '';
  for (let i = 0; i < 220; i++) {
    const a = (i / 220) * 6.2832, c = Math.cos(a), s = Math.sin(a), r = (1 + 0.03 * Math.sin(15 * a)) * 0.97;
    d += (i ? 'L' : 'M') + (0.5 + 0.5 * Math.sign(c) * Math.pow(Math.abs(c), 0.34) * r).toFixed(3) + ' ' + (0.5 + 0.5 * Math.sign(s) * Math.pow(Math.abs(s), 0.34) * r).toFixed(3);
  }
  return d + 'Z';
})();

// файл .ics для календаря (время «плавающее» — по часам телефона)
const icsEsc = (v) => String(v).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
function makeIcs(start, title, desc) {
  const end = new Date(start.getTime() + 3 * 3600e3);
  const f = (d) => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}00`;
  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}${p2(now.getUTCSeconds())}Z`;
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//winter-invitation//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${now.getTime()}@winter-invitation`, `DTSTAMP:${stamp}`,
    `DTSTART:${f(start)}`, `DTEND:${f(end)}`, `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(desc)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n';
}
// по стандарту строки длиннее 75 байт переносятся (пробел в начале продолжения)
function fold(line) {
  const enc = new TextEncoder(); const out = []; let cur = '', n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (n + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; n = 0; }
    cur += ch; n += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}

export default function Invitation() {
  const [lang, setLang] = useState('ru');
  const [prof, setProf] = useState('girl');
  const [today, setToday] = useState('');
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [A, setA] = useState({ date: '', time: '19:00', note: '' });
  const [S, setS] = useState({ f: { s: [], o: '' }, a: { s: [], o: '' }, p: { s: [], o: '' } });
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0, r: 0 });
  const [playing, setPlaying] = useState(false);
  const [mu, setMu] = useState(false);
  const [now, setNow] = useState(0);
  const justDodged = useRef(false);

  useEffect(() => {
    const hs = location.hash.slice(1).toLowerCase().split('-');
    const pf = hs.includes('wife') ? 'wife' : 'girl';
    setProf(pf);
    const l = ['ru', 'uz', 'en'].find((x) => hs.includes(x)) || CFG.lang || (navigator.language || 'ru').slice(0, 2);
    if (T[l]) setLang(l);
    setToday(localToday());
    // восстановить ответы, если она закрыла страницу на середине (#reset в ссылке — начать заново)
    try {
      if (hs.includes('reset')) localStorage.removeItem(storeKey(pf));
      const sv = JSON.parse(localStorage.getItem(storeKey(pf)) || 'null');
      if (sv && sv.step > 0) {
        setStep(Math.min(sv.step, 6));
        if (sv.A) setA(sv.A);
        if (sv.S) setS(sv.S);
        setMu(true); // кнопка 🔇 — включить музыку одним нажатием
      }
    } catch (e) {}
    setReady(true);
    preloadMusic();
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storeKey(prof), JSON.stringify({ step, A, S })); } catch (e) {}
  }, [ready, prof, step, A, S]);
  // тикающий отсчёт на последнем экране
  useEffect(() => {
    if (step !== 6) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [step]);

  const t = T[lang];
  const TO = t.pr[prof][0] + (CFG.names[prof] ? ', ' + CFG.names[prof] : '');
  const FR = t.pr[prof][1];

  const start = () => new Date(`${A.date}T${A.time || '00:00'}`);
  const fdate = () => {
    const d = new Date(A.date + 'T00:00');
    if (isNaN(d)) return '';
    return `${t.wd[d.getDay()]}, ${d.getDate()} ${t.mo[d.getMonth()]}, ${A.time}` + (A.note.trim() ? ` (${A.note.trim()})` : '');
  };
  const lst = (k) => S[k].s.map((i) => t[LIST[k]][i][1]).concat(S[k].o.trim() || []).join(', ');
  const msg = () => `${t.m}\n${t.l[0]}: ${fdate()}\n${t.l[1]}: ${lst('f')}\n${t.l[2]}: ${lst('a')}\n${t.l[3]}: ${lst('p')}`;
  const tgl = () => {
    const e = encodeURIComponent(msg());
    return CFG.tg ? `https://t.me/${CFG.tg.replace('@', '')}?text=${e}` : `https://t.me/share/url?url=%20&text=${e}`;
  };

  const setMusic = (on) => music(on).then(setPlaying);
  const yes = () => { setMusic(true); setMu(true); burst(90); setStep(1); };
  const next = () => { const n = step + 1; if (n === 2) burst(60); if (n === 6) burst(170); setStep(n); };
  const back = () => setStep(step - 1);
  const dodge = () => {
    if (dodges >= MAXD) return;
    setDodges(dodges + 1);
    const side = Math.random() < 0.5 ? -1 : 1;
    setPos({ x: side * rnd(30, 70), y: rnd(-14, 22), r: side * rnd(4, 10) });
  };
  // мышь: убегает при наведении; палец: убегает при касании, а после 5 попыток нажимается
  const noEnter = (e) => { if (e.pointerType === 'mouse') dodge(); };
  const noDown = (e) => { justDodged.current = false; if (e.pointerType !== 'mouse' && dodges < MAXD) { e.preventDefault(); justDodged.current = true; dodge(); } };
  const noClick = () => { if (justDodged.current) { justDodged.current = false; return; } if (dodges >= MAXD) yes(); };
  const tog = (i) => {
    const k = KEYS[step][0];
    setS((p) => { const s = p[k].s; return { ...p, [k]: { ...p[k], s: s.includes(i) ? s.filter((x) => x !== i) : [...s, i] } }; });
  };
  const own = (v) => { const k = KEYS[step][0]; setS((p) => ({ ...p, [k]: { ...p[k], o: v } })); };
  const copy = () => { try { navigator.clipboard.writeText(msg()).catch(() => {}); } catch (e) {} };
  const addCal = () => {
    try {
      const desc = [1, 2, 3].map((i) => `${t.l[i]}: ${lst('fap'[i - 1]) || '—'}`).join('\n') + (A.note.trim() ? `\n${A.note.trim()}` : '') + `\n— ${FR} ❤️`;
      const blob = new Blob([makeIcs(start(), t.ev, desc)], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'svidanie.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) {}
  };

  const countdown = () => {
    const ms = start().getTime() - now;
    if (!now || isNaN(ms)) return null;
    if (ms <= 0) return <div className="cdn">{t.cn}</div>;
    const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    return (
      <div className="cd">
        <div className="cdl">{t.cd}</div>
        <div className="cdr">
          {v.map((n, i) => (
            <div key={i}><b>{i ? p2(n) : n}</b><small>{t.cu[i]}</small></div>
          ))}
        </div>
      </div>
    );
  };

  const ok = step === 2 ? !!(A.date && A.time)
    : step >= 3 && step <= 5 ? S[KEYS[step][0]].s.length > 0 || S[KEYS[step][0]].o.trim() !== ''
    : true;
  const nav = (label) => (
    <>
      <button className="b" disabled={!ok} onClick={next}>{label || t.nx}</button>
      <button className="bk" onClick={back}>← {t.bk}</button>
    </>
  );

  let body;
  if (step === 0) {
    const shy = dodges / MAXD; // 0 → 1
    body = (
      <>
        <PicA />
        <h2>{t.q}</h2>
        <p>{TO}, {t.qp}</p>
        <div className="yn">
          {/* «Да» растёт с каждой попыткой нажать «Нет» */}
          <button className="b pulse yes" onClick={yes}
            style={{ fontSize: `${1.05 + shy * 0.45}rem`, paddingTop: 19 + shy * 9, paddingBottom: 19 + shy * 9 }}>{t.y}</button>
          {/* «Нет» отскакивает и становится всё меньше */}
          <button className="b g" id="no"
            style={{ transform: `translate(${pos.x}px,${pos.y}px) rotate(${pos.r}deg) scale(${1 - shy * 0.35})` }}
            onPointerEnter={noEnter} onPointerDown={noDown}
            onClick={noClick}>{t.n[dodges]}</button>
        </div>
      </>
    );
  } else if (step === 1) body = (
    <>
      <PicB />
      <h2>{t.c}</h2>
      <p>{t.cp}</p>
      <button className="b pulse" onClick={next}>{t.cy}</button>
    </>
  );
  else if (step === 2) body = (
    <>
      <PicC />
      <h2>{t.dt}</h2>
      <div className="dtr">
        <div>
          <label htmlFor="date">{t.dl}</label>
          <input id="date" type="date" min={today} value={A.date} onChange={(e) => setA({ ...A, date: e.target.value })} />
        </div>
        <div>
          <label htmlFor="time">{t.tl}</label>
          <input id="time" type="time" value={A.time} onChange={(e) => setA({ ...A, time: e.target.value })} />
        </div>
      </div>
      <input placeholder={t.nt} value={A.note} onChange={(e) => setA({ ...A, note: e.target.value })} />
      {nav(ok ? t.nx : t.pd)}
    </>
  );
  else if (step <= 5) {
    const [k, list, title, sub] = KEYS[step];
    body = (
      <>
        <h2>{t[title]}</h2>
        <p>{t[sub]}</p>
        <div className="grid">
          {t[list].map((o, i) => (
            <button key={i} className={'opt' + (S[k].s.includes(i) ? ' on' : '')} onClick={() => tog(i)}>
              <i>{o[0]}</i>{o[1]}
            </button>
          ))}
        </div>
        <input placeholder={t.own} value={S[k].o} onChange={(e) => own(e.target.value)} />
        {nav()}
      </>
    );
  } else body = (
    <>
      <PicB />
      <h2>{t.dh}</h2>
      <p>{t.dp}</p>
      {countdown()}
      {[fdate(), lst('f'), lst('a'), lst('p')].map((v, i) => (
        <div className="sum" key={i}><b>{t.l[i]}</b><span>{v || '—'}</span></div>
      ))}
      <a className="b pulse" href={tgl()} target="_blank" rel="noopener noreferrer" onClick={copy}>{t.snd}</a>
      <button className="b o" onClick={addCal}>{t.cal}</button>
      <p style={{ fontSize: '.85rem', margin: '12px 0 0' }}>{t.hint}</p>
      <button className="bk" onClick={back}>← {t.bk}</button>
      <p style={{ margin: '12px 0 0' }}>— {FR} ❤️</p>
    </>
  );

  const pct = (step / 6) * 100;
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <clipPath id="wv" clipPathUnits="objectBoundingBox"><path d={WV} suppressHydrationWarning /></clipPath>
      </svg>
      <div className="phone">
        <div className="notch"><i /></div>
        <div className="tb">
          <div className="lg">
            {['ru', 'uz', 'en'].map((l) => (
              <button key={l} className={l === lang ? 'on' : ''} onClick={() => { setLang(l); setDodges(0); setPos({ x: 0, y: 0, r: 0 }); }}>{l.toUpperCase()}</button>
            ))}
          </div>
          {mu && <button id="mu" title="Music" onClick={() => setMusic(!playing)}>{playing ? '🔊' : '🔇'}</button>}
        </div>
        <div className="bar"><b style={{ width: pct + '%' }} /><span style={{ left: pct + '%' }}>♥</span></div>
        <div className="cw">
          <main className="card"><div className="s" key={step + lang}>{body}</div></main>
        </div>
      </div>
      <Snow />
      <Santa />
    </>
  );
}
