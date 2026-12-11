// ===== НАСТРОЙКИ: меняй здесь =====
export const CFG = {
  tg: '@rasulov_bekhzod',                      // твой Telegram-username без @, например 'ivan_petrov'. Пусто = она выберет чат сама
  names: { wife: 'Farangiz', girl: 'Farangiz' }, // имя добавится к обращению, например { wife: 'Дилноза', girl: 'Мадина' }
  song: '/music/song.mp3',                    // своя музыка: положи mp3 в public/music/ и впиши '/music/song.mp3'. Пусто = встроенная «Jingle Bells»
  volume: 0.7,                 // громкость своей песни, от 0 до 1
  lang: '',                    // 'ru' | 'uz' | 'en' ; пусто = язык телефона
  site: '',                    // адрес сайта для превью в Telegram, например 'https://winter-date.vercel.app'. На Vercel можно оставить пустым
};
// Ссылки: добавь к адресу #wife или #girlfriend, а язык через дефис: #wife-uz, #girlfriend-en
