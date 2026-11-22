import type { Product } from '../data/products';

/** Petit générateur pseudo-aléatoire stable : même produit, même poussière d'or. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SANS = `Futura,'Century Gothic','Avenir Next',Helvetica,Arial,sans-serif`;
const ARABIC = `'Geeza Pro','Noto Naskh Arabic','Segoe UI',Tahoma,sans-serif`;
const shadow = (rx = 170) => `<ellipse cx="400" cy="872" rx="${rx}" ry="16" fill="#000" opacity=".7"/>`;

function bottle(id: string, name: string, liquid: string) {
  const words = name.toUpperCase().replace('ÉLIXIR DE ', '').replace('LE ', '').split(' ');
  const label = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [words.join(' ')];
  return `
  <g>
    ${shadow()}
    <ellipse cx="400" cy="874" rx="120" ry="7" fill="${liquid}" opacity=".25"/>
    <rect x="368" y="150" width="64" height="128" rx="30" fill="url(#dark-${id})"/>
    <rect x="386" y="168" width="8" height="84" rx="4" fill="#fff" opacity=".12"/>
    <rect x="346" y="268" width="108" height="74" rx="10" fill="url(#gold-${id})"/>
    <g stroke="#6d4d10" stroke-width="2" opacity=".55">
      ${Array.from({ length: 11 }, (_, i) => `<path d="M${356 + i * 9} 276v58"/>`).join('')}
    </g>
    <rect x="346" y="268" width="108" height="8" rx="4" fill="#fff3c4" opacity=".55"/>
    <rect x="362" y="340" width="76" height="34" fill="url(#glass-${id})"/>
    <path d="M362 372h76c8 34 96 40 96 104v330c0 30-22 52-52 52H318c-30 0-52-22-52-52V476c0-64 88-70 96-104z" fill="url(#glass-${id})"/>
    <path d="M276 520h248v286c0 24-18 42-42 42H318c-24 0-42-18-42-42z" fill="${liquid}" opacity=".5"/>
    <path d="M276 520c40-10 80 8 124 0s84-10 124 0v10H276z" fill="${liquid}" opacity=".5"/>
    <path d="M292 470c0-30 26-46 50-56v410c-28 0-50-10-50-32z" fill="#fff" opacity=".07"/>
    <rect x="304" y="486" width="10" height="300" rx="5" fill="#fff" opacity=".22"/>
    <rect x="498" y="500" width="5" height="250" rx="2.5" fill="#fff" opacity=".1"/>
    <rect x="296" y="556" width="208" height="218" rx="10" fill="#070707" stroke="url(#gold-${id})" stroke-width="2.5"/>
    <rect x="306" y="566" width="188" height="198" rx="6" fill="none" stroke="#d4a537" stroke-width=".8" opacity=".5"/>
    <path d="M336 624a66 66 0 0 1 128 0" fill="none" stroke="url(#gold-${id})" stroke-width="2"/>
    <text x="400" y="642" text-anchor="middle" font-family="${ARABIC}" font-size="46" font-weight="700" fill="url(#gold-${id})">دبي</text>
    <text x="400" y="684" text-anchor="middle" font-family="${SANS}" font-size="30" letter-spacing="3" fill="url(#gold-${id})">Elixir</text>
    <path d="M340 702h120" stroke="#d4a537" stroke-width="1" opacity=".6"/>
    ${label.map((l, i) => `<text x="400" y="${726 + i * 19}" text-anchor="middle" font-family="${SANS}" font-size="14" letter-spacing="2.5" fill="#e9d9ae">${esc(l)}</text>`).join('')}
  </g>`;
}

export function roller(id: string) {
  const needles = Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 12 }, (_, c) => `<circle cx="${(316 + c * 15.3 + (r % 2) * 7).toFixed(1)}" cy="${292 + r * 17}" r="2.4"/>`).join(''),
  ).join('');
  return `
  <g>
    ${shadow(110)}
    <rect x="368" y="470" width="64" height="400" rx="32" fill="url(#dark-${id})"/>
    <rect x="382" y="496" width="8" height="340" rx="4" fill="#fff" opacity=".14"/>
    <rect x="364" y="524" width="72" height="14" rx="5" fill="url(#gold-${id})"/>
    <rect x="364" y="796" width="72" height="14" rx="5" fill="url(#gold-${id})"/>
    <text x="400" y="676" text-anchor="middle" font-family="${SANS}" font-size="20" letter-spacing="3" fill="url(#gold-${id})" transform="rotate(-90 400 670)">ELIXIR</text>
    <rect x="389" y="414" width="22" height="64" fill="url(#gold-${id})"/>
    <path d="M288 318v44c0 34 26 58 60 58h104c34 0 60-24 60-58v-44" fill="none" stroke="url(#gold-${id})" stroke-width="14" stroke-linecap="round"/>
    <rect x="300" y="274" width="200" height="96" rx="24" fill="url(#dark-${id})" stroke="url(#gold-${id})" stroke-width="2.5"/>
    <rect x="312" y="282" width="176" height="10" rx="5" fill="#fff" opacity=".1"/>
    <g fill="#f3dc97">${needles}</g>
    <rect x="282" y="298" width="16" height="48" rx="5" fill="url(#gold-${id})"/>
    <rect x="502" y="298" width="16" height="48" rx="5" fill="url(#gold-${id})"/>
  </g>`;
}

function trimmer(id: string) {
  const teeth = Array.from({ length: 19 }, (_, i) => `<rect x="${(325 + i * 8).toFixed(0)}" y="246" width="5" height="34" rx="1.5"/>`).join('');
  return `
  <g>
    ${shadow(130)}
    <g fill="#e6e6e6">${teeth}</g>
    <rect x="320" y="274" width="160" height="12" rx="3" fill="#bdbdbd"/>
    <path d="M322 286h156l-12 100H334z" fill="url(#gold-${id})"/>
    <path d="M322 286h156l-2 14H324z" fill="#fff3c4" opacity=".5"/>
    <rect x="330" y="380" width="140" height="484" rx="46" fill="url(#dark-${id})"/>
    <rect x="346" y="414" width="9" height="400" rx="4.500" fill="#fff" opacity=".14"/>
    <rect x="330" y="500" width="140" height="9" fill="url(#gold-${id})"/>
    <circle cx="400" cy="584" r="26" fill="#070707" stroke="url(#gold-${id})" stroke-width="3"/>
    <g fill="none" stroke="#f3dc97" stroke-width="3.500" stroke-linecap="round"><path d="M400 571v12"/><path d="M391 577a13 13 0 1 0 18 0"/></g>
    <text x="400" y="696" text-anchor="middle" font-family="${ARABIC}" font-size="36" font-weight="700" fill="url(#gold-${id})">دبي</text>
    <text x="400" y="730" text-anchor="middle" font-family="${SANS}" font-size="22" letter-spacing="3" fill="url(#gold-${id})">Elixir</text>
    <g fill="#f3dc97"><circle cx="382" cy="800" r="4"/><circle cx="400" cy="800" r="4"/><circle cx="418" cy="800" r="4" opacity=".35"/></g>
  </g>`;
}

function brush(id: string) {
  const bristles = Array.from({ length: 34 }, (_, i) => {
    const x = 246 + i * 9.4;
    const edge = Math.sqrt(Math.max(0, 1 - ((x - 400) / 172) ** 2)) * 92;
    return `<path d="M${x.toFixed(1)} ${(440 + edge - 6).toFixed(1)}v${(20 + (i % 3) * 4).toFixed(0)}"/>`;
  }).join('');
  const teeth = Array.from({ length: 30 }, (_, i) => `<rect x="${(226 + i * 11.8).toFixed(1)}" y="722" width="${i < 15 ? 7 : 4.500}" height="96" rx="2.500"/>`).join('');
  return `
  <g>
    <ellipse cx="400" cy="872" rx="200" ry="14" fill="#000" opacity=".7"/>
    <g stroke="#120b04" stroke-width="5" stroke-linecap="round">${bristles}</g>
    <ellipse cx="400" cy="440" rx="176" ry="96" fill="url(#wood-${id})" stroke="url(#gold-${id})" stroke-width="2.500"/>
    <path d="M250 410c40-46 110-66 190-58" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".14"/>
    <text x="400" y="440" text-anchor="middle" font-family="${ARABIC}" font-size="44" font-weight="700" fill="url(#gold-${id})">دبي</text>
    <text x="400" y="478" text-anchor="middle" font-family="${SANS}" font-size="26" letter-spacing="3" fill="url(#gold-${id})">Elixir</text>
    <g fill="#4a2c12">${teeth}</g>
    <rect x="218" y="672" width="364" height="56" rx="12" fill="url(#wood-${id})" stroke="url(#gold-${id})" stroke-width="2"/>
    <rect x="232" y="682" width="336" height="6" rx="3" fill="#fff" opacity=".12"/>
    <text x="400" y="709" text-anchor="middle" font-family="${SANS}" font-size="17" letter-spacing="5" fill="url(#gold-${id})">DUBAI ELIXIR</text>
  </g>`;
}

/** Décor commun à tous les visuels : fond sombre, halo, poussière d'or et arcs du logo. */
export function backdropSvg(slug: string, glow: string, subject = '', label = '') {
  const id = slug.replace(/[^a-z]/g, '').slice(0, 10);
  const rand = rng([...slug].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const dust = Array.from({ length: 260 }, () => {
    // Poussière concentrée en haut à gauche et en bas à droite, comme sur la carte de la marque.
    const corner = rand() > 0.5;
    const spread = Math.pow(rand(), 1.6);
    const ang = rand() * Math.PI * 0.5;
    const d = spread * 520;
    const x = corner ? Math.cos(ang) * d : 800 - Math.cos(ang) * d;
    const y = corner ? Math.sin(ang) * d : 1000 - Math.sin(ang) * d;
    const r = 0.6 + rand() * 2.1;
    const o = (0.15 + rand() * 0.75) * (1 - spread * 0.8);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" opacity="${o.toFixed(2)}"/>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img" aria-label="${esc(label)}">
  <defs>${defs(id, glow)}</defs>
  <rect width="800" height="1000" fill="#050505"/>
  <rect width="800" height="1000" fill="url(#bg-${id})"/>
  <g fill="#d9ae45">${dust}</g>
  <g fill="none" stroke="url(#gold-${id})" stroke-linecap="round" opacity=".8">
    <path d="M118 470a300 300 0 0 1 564 0" stroke-width="3"/>
    <path d="M104 486a316 316 0 0 1 588-10" stroke-width="1.500"/>
    <path d="M124 700a300 300 0 0 0 552 0" stroke-width="3"/>
    <path d="M110 690a320 320 0 0 0 584 8" stroke-width="1.500"/>
  </g>
  ${subject}
</svg>`;
}

/** Dégradés partagés par le décor et les objets dessinés. */
export function defs(id: string, glow = '#d4a537') {
  return `
    <radialGradient id="bg-${id}" cx="50%" cy="56%" r="62%">
      <stop offset="0" stop-color="${glow}" stop-opacity=".3"/>
      <stop offset=".45" stop-color="#1a1306" stop-opacity=".9"/>
      <stop offset="1" stop-color="#050505"/>
    </radialGradient>
    <linearGradient id="gold-${id}" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#f6e3a1"/><stop offset=".45" stop-color="#d4a537"/><stop offset="1" stop-color="#8a6417"/>
    </linearGradient>
    <linearGradient id="glass-${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#2b1c0a"/><stop offset=".3" stop-color="#3a2710"/><stop offset=".7" stop-color="#1c1207"/><stop offset="1" stop-color="#0b0704"/>
    </linearGradient>
    <linearGradient id="dark-${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#2e2e2e"/><stop offset=".4" stop-color="#161616"/><stop offset="1" stop-color="#050505"/>
    </linearGradient>
    <linearGradient id="wood-${id}" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#8a5526"/><stop offset=".5" stop-color="#5e3716"/><stop offset="1" stop-color="#34200d"/>
    </linearGradient>`;
}

/** Visuel produit dessiné, utilisé tant qu'il n'y a pas de vraie photo. */
export function bottleSvg(p: Product) {
  const id = p.slug.replace(/[^a-z]/g, '').slice(0, 10);
  const liquid = p.art.liquid ?? '#c98a1e';
  const subject = {
    bottle: () => bottle(id, p.name, liquid),
    duo: () =>
      `<g transform="translate(-118 96) scale(.86)">${bottle(id, 'Élixir de Pousse', '#c98a1e')}</g>
       <g transform="translate(230 96) scale(.86)">${bottle(id, 'Élixir de Soin Parfumé', '#a8572a')}</g>`,
    kit: () =>
      `<g transform="translate(-124 96) scale(.86)">${bottle(id, 'Élixir de Pousse', liquid)}</g>
       <g transform="translate(262 122) scale(.82)">${roller(id)}</g>`,
    roller: () => roller(id),
    trimmer: () => trimmer(id),
    brush: () => brush(id),
  }[p.art.kind]();
  return backdropSvg(p.slug, p.art.glow, subject, `${p.name} Dubai Elixir`);
}
