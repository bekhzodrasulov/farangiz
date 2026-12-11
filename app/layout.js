import './globals.css';
import '@fontsource/comfortaa/latin-400.css';
import '@fontsource/comfortaa/latin-700.css';
import '@fontsource/comfortaa/cyrillic-400.css';
import '@fontsource/comfortaa/cyrillic-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/cyrillic-800.css';
import { CFG } from '../lib/config';

// Превью ссылки в Telegram: картинка — app/opengraph-image.jpg, тексты — ниже
const OG = { title: 'У меня для тебя кое-что есть ❄️', description: 'Зимнее приглашение только для тебя 💌' };
export const metadata = {
  ...(CFG.site ? { metadataBase: new URL(CFG.site) } : {}),
  title: 'Зимнее приглашение',
  description: 'Приглашение на зимнее свидание',
  openGraph: { ...OG, type: 'website', locale: 'ru_RU' },
  twitter: { card: 'summary_large_image', ...OG },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#fbeef7' };

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
