// Social share images (1200 x 630) for pages without their own: the two Markdown project pages, the personal
// projects, the CV, Publications and the blog index. Same look as the default card (scripts/gen-og.mjs), with the
// page's title and, where the page has one, its image on the right.
//   node scripts/gen-og-pages.mjs        (CHROME=... if Chrome isn't in the default place)
import sharp from 'sharp';
import { parse } from 'yaml';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = 'public/images/og';

const font = (file) => `data:font/woff2;base64,${readFileSync(`src/styles/fonts/${file}`).toString('base64')}`;
const girih = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'><g fill='none' stroke='white' stroke-width='1.2'><path d='M30 14 L46 30 L30 46 L14 30 Z'/><path d='M19 19 H41 V41 H19 Z'/><path d='M30 0 V14 M46 30 H60 M30 46 V60 M0 30 H14'/><path d='M8 0 L0 8 M52 0 L60 8 M0 52 L8 60 M60 52 L52 60'/><circle cx='30' cy='30' r='4'/></g></svg>",
);
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Front matter of a content file. */
const meta = (file) => parse(readFileSync(file, 'utf8').split('---')[1]);
/** The first sentence of a description. */
const firstSentence = (text) => text.replace(/\s+/g, ' ').trim().match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? text;

const cards = [];
for (const id of ['movi', 'motion-model']) {
  const m = meta(`src/content/projects/${id}.md`);
  cards.push({ name: id, kicker: `Project · ${String(m.date).slice(0, 4)}`, title: m.title, sub: firstSentence(m.description),
    image: `src/assets/projects/${m.image}` });
}
for (const id of ['isfahan-look', 'pahlavan']) {
  const m = meta(`src/content/personal/${id}.md`);
  // App screenshots: keep their top-left corner, where the content starts.
  cards.push({ name: id, kicker: m.kind, title: m.title, sub: firstSentence(m.description), image: `src/assets/personal/${m.image}`,
    position: 'left top' });
}
cards.push(
  { name: 'cv', kicker: 'Saeed Ghorbani', title: 'Curriculum Vitae', sub: 'Education, experience, awards and talks.' },
  { name: 'publications', kicker: 'Saeed Ghorbani', title: 'Publications',
    sub: 'Papers in machine learning, computer vision, generative models and human motion.' },
  { name: 'blog', kicker: 'Saeed Ghorbani', title: 'Blog', sub: 'Writing on motion, machine learning and generative models.' },
);

function html({ kicker, title, sub, image, position = 'center top' }) {
  const picture = image
    ? `<div class="pic"><img src="file://${resolve(image)}" style="object-position: ${position}"></div>`
    : `<svg class="rosette" viewBox="0 0 400 400"><g fill="none" stroke="#3cc8c2" stroke-width="1.4"><circle cx="200" cy="200" r="190"/><circle cx="200" cy="200" r="178" stroke-dasharray="2 6"/><path d="M200 40 L360 200 L200 360 L40 200 Z"/><path d="M87 87 H313 V313 H87 Z"/><circle cx="200" cy="200" r="110"/><circle cx="200" cy="200" r="22" stroke="#e7b85a"/></g></svg>`;
  const size = title.length > 22 ? 70 : title.length > 14 ? 86 : 104;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: C; src: url(${font('cormorant-garamond-latin-600-normal.woff2')}); font-weight: 600; }
@font-face { font-family: L; src: url(${font('literata-latin-wght-normal.woff2')}); font-weight: 200 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #111733; color: #e7e9f4; font-family: L, serif; }
.wash { position: absolute; inset: 0; background: linear-gradient(120deg, rgba(60,80,170,.35), rgba(24,33,63,0) 55%, rgba(19,90,110,.3)); }
.tiles { position: absolute; inset: 0; background: #7f93e6; opacity: .22;
  -webkit-mask: url("data:image/svg+xml;utf8,${girih}") 0 0 / 64px 64px, linear-gradient(90deg, transparent 30%, #000 90%);
  -webkit-mask-composite: source-in; }
svg.rosette { position: absolute; right: -150px; top: 50%; width: 560px; translate: 0 -50%; opacity: .45; }
.pic { position: absolute; right: 64px; top: 64px; bottom: 64px; width: 470px; border-radius: 22px; overflow: hidden;
  border: 2px solid rgba(231,184,90,.55); box-shadow: 0 24px 60px rgba(0,0,0,.45); background: #0d1329; }
.pic img { width: 100%; height: 100%; object-fit: cover; }
.text { position: absolute; left: 80px; top: 50%; translate: 0 -50%; width: ${image ? 540 : 760}px; }
.kicker { color: #e7b85a; font-variant: small-caps; letter-spacing: .18em; font-size: 24px; }
h1 { font-family: C, serif; font-weight: 600; font-size: ${size}px; line-height: 1.02; margin-top: 16px; }
.rule { width: 72px; height: 3px; background: #e7b85a; border-radius: 2px; margin: 28px 0 24px; }
p { color: #99a2c3; font-size: 25px; line-height: 1.5; }
.site { position: absolute; left: 80px; bottom: 44px; color: #6f7aa3; font-size: 20px; letter-spacing: .04em; }
</style></head><body><div class="wash"></div><div class="tiles"></div>${picture}
<div class="text"><div class="kicker">${escape(kicker)}</div><h1>${escape(title)}</h1><div class="rule"></div><p>${escape(sub)}</p></div>
<div class="site">saeed1262.github.io</div></body></html>`;
}

mkdirSync(OUT, { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'og-'));
for (const card of cards) {
  const page = join(dir, `${card.name}.html`);
  const shot = join(dir, `${card.name}.png`);
  writeFileSync(page, html(card));
  execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    '--force-device-scale-factor=1', '--window-size=1200,630', `--screenshot=${shot}`, `file://${page}`], { stdio: 'ignore' });
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(join(OUT, `${card.name}.jpg`));
  console.log(`wrote ${OUT}/${card.name}.jpg`);
}
rmSync(dir, { recursive: true, force: true });
