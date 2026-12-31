// Prépare, à partir de la photo du flacon, les trois images qui habillent le flacon 3D de la page d'accueil.
//
//   npm run flacon3d
//
// À relancer seulement si la photo src/assets/photos/flacon.png change (les cotes sont dans src/scripts/elixir3d/cotes.ts).
//
//  1. flacon-habillage.png : la photo, inscriptions dorées effacées (elles sont reposées à part, pour tourner
//     avec le flacon) et couleurs prolongées hors de la silhouette (pas de liseré sombre sur les bords).
//  2. etiquette-couleur.png et etiquette-masque.png : les inscriptions dorées seules, « déroulées » autour de l'axe.
//     La première donne leur couleur (celle de la photo), la seconde leur forme (blanc = doré). Deux images sans
//     transparence : elles se compressent bien, sans frange sombre autour des lettres.
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url));
const SOURCE = `${racine}src/assets/photos/flacon.png`;
const SORTIE = `${racine}src/assets/showcase/3d`;

// Cotes relevées sur la photo : axe du flacon, rayon du corps, lignes haute et basse de l'étiquette, demi-angle couvert.
const AXE = 542.25, RAYON = 239.5, HAUT = 650, BAS = 1345, THETA = (62 * Math.PI) / 180;
const lisse = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const { data, info } = await sharp(SOURCE).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const at = (x, y) => (y * W + x) * 4;

/* ---------- 1. Habillage ---------- */
const base = Buffer.from(data);

// Zone des inscriptions : la paroi y est un cylindre, son éclairage ne dépend que de la colonne, avec un lent
// dégradé vertical. On la reconstruit donc en interpolant entre deux bandes intactes de la photo, juste au-dessus
// et juste au-dessous des inscriptions : il ne reste aucun fantôme des lettres quand le flacon montre son dos.
const bande = (y0, y1) => {
  const o = new Float32Array(W * 3);
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) o[x * 3 + c] += data[at(x, y) + c] / (y1 - y0 + 1);
  return o;
};
const dessus = bande(672, 684), dessous = bande(1342, 1354);
for (let y = 684; y <= 1342; y++) {
  const t = (y - 678) / (1348 - 678), k = Math.min(lisse(684, 692, y), 1 - lisse(1334, 1342, y));
  for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
    const m = dessus[x * 3 + c] + (dessous[x * 3 + c] - dessus[x * 3 + c]) * t;
    base[at(x, y) + c] = Math.round(base[at(x, y) + c] * (1 - k) + m * k);
  }
}

// Prolongement des couleurs hors de la silhouette, ligne par ligne.
// Le détourage de la photo n'est pas parfaitement opaque à l'intérieur (alpha de 245 à 253) : le bord de la silhouette
// est le premier pixel franchement opaque, pas le premier pixel à 255.
const OPAQUE = 200;
let premiere = -1, derniere = -1;
for (let y = 0; y < H; y++) {
  let g = -1, d = -1;
  for (let x = 0; x < W; x++) if (base[at(x, y) + 3] >= OPAQUE) { g = x; break; }
  for (let x = W - 1; x >= 0; x--) if (base[at(x, y) + 3] >= OPAQUE) { d = x; break; }
  if (g < 0) continue;
  if (premiere < 0) premiere = y;
  derniere = y;
  g = Math.min(g + 2, d); d = Math.max(d - 2, g); // deux pixels en retrait : ceux du bord sont teintés par le détourage
  for (let x = 0; x < g; x++) for (let c = 0; c < 3; c++) base[at(x, y) + c] = base[at(g, y) + c];
  for (let x = d + 1; x < W; x++) for (let c = 0; c < 3; c++) base[at(x, y) + c] = base[at(d, y) + c];
}
for (let y = 0; y < premiere; y++) base.copy(base, at(0, y), at(0, premiere), at(0, premiere + 1));
for (let y = derniere + 1; y < H; y++) base.copy(base, at(0, y), at(0, derniere), at(0, derniere + 1));
await sharp(base, { raw: { width: W, height: H, channels: 4 } }).removeAlpha().png({ compressionLevel: 9 }).toFile(`${SORTIE}/flacon-habillage.png`);

/* ---------- 2. Étiquette déroulée ---------- */
// On suréchantillonne la zone, puis chaque colonne de sortie correspond à un angle autour de l'axe.
const K = 3, x0 = Math.floor(AXE - RAYON), largeur = Math.ceil(2 * RAYON) + 1, hauteur = BAS - HAUT;
const zoom = await sharp(SOURCE).extract({ left: x0, top: HAUT, width: largeur, height: hauteur }).removeAlpha().resize(largeur * K, hauteur * K, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
const ZW = zoom.info.width, ZH = zoom.info.height, zd = zoom.data;
const px = (x, y, c) => zd[(Math.max(0, Math.min(ZH - 1, y)) * ZW + Math.max(0, Math.min(ZW - 1, x))) * 3 + c];
const bilineaire = (x, y, c) => {
  const xf = Math.floor(x), yf = Math.floor(y), a = x - xf, b = y - yf;
  return px(xf, yf, c) * (1 - a) * (1 - b) + px(xf + 1, yf, c) * a * (1 - b) + px(xf, yf + 1, c) * (1 - a) * b + px(xf + 1, yf + 1, c) * a * b;
};
const OW = 1024, OH = Math.round((hauteur / (2 * THETA * RAYON)) * OW);
const couleur = new Float32Array(OW * OH * 3), alpha = new Float32Array(OW * OH);
for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
  const angle = ((x + 0.5) / OW - 0.5) * 2 * THETA;
  const sx = (AXE + RAYON * Math.sin(angle) - x0) * K, sy = ((y + 0.5) / OH) * hauteur * K;
  const r = bilineaire(sx, sy, 0), g = bilineaire(sx, sy, 1), b = bilineaire(sx, sy, 2), i = y * OW + x;
  alpha[i] = lisse(16, 52, r - b); // le doré est le seul endroit où le rouge domine nettement le bleu
  couleur[i * 3] = r; couleur[i * 3 + 1] = g; couleur[i * 3 + 2] = b;
}
// Les pixels du bord sont mêlés au noir du flacon : ils reprennent la couleur dorée franche la plus proche.
const franc = new Uint8Array(OW * OH);
for (let i = 0; i < OW * OH; i++) franc[i] = alpha[i] > 0.92 ? 1 : 0;
for (let passe = 0; passe < 10; passe++) {
  const ajouts = [];
  for (let y = 1; y < OH - 1; y++) for (let x = 1; x < OW - 1; x++) {
    const i = y * OW + x;
    if (franc[i]) continue;
    let n = 0, r = 0, g = 0, b = 0;
    for (const j of [i - 1, i + 1, i - OW, i + OW, i - OW - 1, i - OW + 1, i + OW - 1, i + OW + 1]) if (franc[j]) { n++; r += couleur[j * 3]; g += couleur[j * 3 + 1]; b += couleur[j * 3 + 2]; }
    if (n) ajouts.push([i, r / n, g / n, b / n]);
  }
  for (const [i, r, g, b] of ajouts) { franc[i] = 1; couleur[i * 3] = r; couleur[i * 3 + 1] = g; couleur[i * 3 + 2] = b; }
}
const teinte = Buffer.alloc(OW * OH * 3), masque = Buffer.alloc(OW * OH);
for (let i = 0; i < OW * OH; i++) {
  // Hors des lettres, un doré uni : la couleur est ainsi définie partout.
  teinte[i * 3] = franc[i] ? Math.round(couleur[i * 3]) : 214;
  teinte[i * 3 + 1] = franc[i] ? Math.round(couleur[i * 3 + 1]) : 160;
  teinte[i * 3 + 2] = franc[i] ? Math.round(couleur[i * 3 + 2]) : 56;
  masque[i] = Math.round(alpha[i] * 255);
}
await sharp(teinte, { raw: { width: OW, height: OH, channels: 3 } }).png({ compressionLevel: 9 }).toFile(`${SORTIE}/etiquette-couleur.png`);
await sharp(masque, { raw: { width: OW, height: OH, channels: 1 } }).png({ compressionLevel: 9 }).toFile(`${SORTIE}/etiquette-masque.png`);

console.log(`Habillage ${W} × ${H} et étiquette ${OW} × ${OH} (couleur + masque) écrits dans src/assets/showcase/3d/`);
