// Prépare le décor du hero à partir de la photo du kit (marbre noir, diffuseur, bougie, derma roller) :
//   1. le flacon de la photo, son bouchon et sa pipette sont effacés (le flacon 3D du site prend leur place) ;
//   2. la photo est très légèrement floutée et assombrie : elle passe derrière le flacon, comme un arrière-plan de photographe ;
//   3. ses bords fondent vers le transparent pour se perdre dans le noir du site.
//
//   npm run decor        → src/assets/showcase/decor.webp
//
// À relancer si la photo du kit change. Les zones à effacer sont données en pixels de la photo d'origine (1254 px de côté).
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const racine = fileURLToPath(new URL('..', import.meta.url));
const SOURCE = process.env.DECOR_SOURCE ?? `${racine}src/assets/photos/kit.png`;
const SORTIE = process.env.DECOR_SORTIE ?? `${racine}src/assets/showcase/decor.webp`;
const num = (nom, defaut) => (process.env[nom] === undefined ? defaut : Number(process.env[nom]));

const BASE = 1254; // côté de la photo d'origine : les zones ci-dessous sont dans cette échelle
const COTE = 1100; // côté de l'image produite
const FLOU = num('DECOR_FLOU', 2.6); // rayon du flou final, en pixels de la sortie
const CLARTE = num('DECOR_CLARTE', 0.86); // 1 = la photo telle quelle
const OMBRE = num('DECOR_OMBRE', 0.75); // clarté de la zone où le flacon de la photo a été effacé
// Fondus des bords, en fraction du côté : [début, fin] de chaque dégradé.
const GAUCHE = [num('DECOR_G0', 0.27), num('DECOR_G1', 0.5)];
const DROITE = [0.86, 1];
const HAUT = [0, 0.16];
const BAS = [num('DECOR_B0', 0.8), num('DECOR_B1', 0.98)];

// Ce qu'on efface : le flacon ouvert, son bouchon doré, sa pipette, et le reflet de l'étiquette dans le marbre.
const ZONES = `
  <rect x="244" y="212" width="352" height="700" rx="70"/>
  <rect x="322" y="104" width="192" height="150" rx="14"/>
  <polygon points="36,640 118,552 252,552 334,636 356,716 512,1000 506,1070 428,1082 356,964 250,856 118,856 36,764"/>
  <rect x="276" y="1046" width="232" height="112" rx="30"/>
`;

const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const brut = (s) => s.raw().toBuffer();
const N = COTE * COTE;

const photo = await brut(sharp(SOURCE).resize(COTE, COTE, { fit: 'cover' }).removeAlpha());
const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${COTE}" height="${COTE}" viewBox="0 0 ${BASE} ${BASE}"><rect width="${BASE}" height="${BASE}" fill="#000"/><g fill="#fff">${ZONES}</g></svg>`);
const trou = await brut(sharp(svg).resize(COTE, COTE).extractChannel(0).blur(3)); // 255 = à effacer

// Comblement : on fait gagner les couleurs des bords vers l'intérieur, couche après couche.
// À chaque passe, chaque pixel encore vide prend la moyenne floue de ses voisins déjà connus.
const image = new Float32Array(N * 3);
const connu = new Float32Array(N);
for (let i = 0; i < N; i++) {
  connu[i] = trou[i] > 20 ? 0 : 1;
  for (let c = 0; c < 3; c++) image[i * 3 + c] = photo[i * 3 + c];
}
const flouter = async (tampon, canaux, sigma) => {
  const octets = Buffer.alloc(tampon.length);
  for (let i = 0; i < tampon.length; i++) octets[i] = Math.max(0, Math.min(255, Math.round(tampon[i])));
  const flou = sharp(octets, { raw: { width: COTE, height: COTE, channels: canaux } }).blur(sigma);
  return brut(canaux === 1 ? flou.extractChannel(0) : flou); // sans cela, une image à un canal ressort en trois
};
for (let passe = 0; passe < 40; passe++) {
  let reste = 0;
  for (let i = 0; i < N; i++) if (!connu[i]) reste++;
  if (!reste) break;
  const pese = new Float32Array(N * 3), poids = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    poids[i] = connu[i] * 255;
    for (let c = 0; c < 3; c++) pese[i * 3 + c] = image[i * 3 + c] * connu[i];
  }
  const [a, w] = await Promise.all([flouter(pese, 3, 14), flouter(poids, 1, 14)]);
  for (let i = 0; i < N; i++) {
    if (connu[i] || w[i] < 64) continue; // on ne remplit que là où assez de voisins sont connus
    for (let c = 0; c < 3; c++) image[i * 3 + c] = (a[i * 3 + c] * 255) / w[i];
  }
  for (let i = 0; i < N; i++) if (!connu[i] && w[i] >= 64) connu[i] = 1;
}

// Le comblement brut garde des traces de sa progression. On le lisse largement, on l'assombrit un peu (c'est une zone d'ombre,
// du côté où le décor s'efface), et on le raccorde à la photo par un bord très doux.
const brutComble = new Float32Array(N * 3);
for (let i = 0; i < N * 3; i++) brutComble[i] = image[i];
const [lisseComble, bord] = await Promise.all([
  flouter(brutComble, 3, 30),
  brut(sharp(svg).resize(COTE, COTE).extractChannel(0).blur(16).linear(1.9, 0)), // zone élargie, bord en dégradé
]);
let graine = 12345;
const hasard = () => ((graine = (graine * 1664525 + 1013904223) >>> 0) / 4294967296);
const comble = Buffer.alloc(N * 3);
for (let i = 0; i < N; i++) {
  const m = Math.min(1, bord[i] / 255);
  const g = m * (hasard() - 0.5) * 7; // un peu de grain, pour que la zone ne paraisse pas plus lisse que le reste
  for (let c = 0; c < 3; c++) {
    const v = photo[i * 3 + c] * (1 - m) + lisseComble[i * 3 + c] * OMBRE * m + g;
    comble[i * 3 + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
}

const fini = await brut(sharp(comble, { raw: { width: COTE, height: COTE, channels: 3 } }).blur(FLOU).linear(CLARTE, 0));

const sortie = Buffer.alloc(N * 4);
for (let y = 0; y < COTE; y++) {
  for (let x = 0; x < COTE; x++) {
    const u = (x + 0.5) / COTE, v = (y + 0.5) / COTE;
    const a = lisse(GAUCHE[0], GAUCHE[1], u) * (1 - lisse(DROITE[0], DROITE[1], u)) * lisse(HAUT[0], HAUT[1], v) * (1 - lisse(BAS[0], BAS[1], v));
    const i = (y * COTE + x) * 3, o = (y * COTE + x) * 4;
    sortie[o] = fini[i]; sortie[o + 1] = fini[i + 1]; sortie[o + 2] = fini[i + 2];
    sortie[o + 3] = Math.round(a * 255);
  }
}
const resultat = sharp(sortie, { raw: { width: COTE, height: COTE, channels: 4 } });
await (SORTIE.endsWith('.png') ? resultat.png({ compressionLevel: 9 }) : resultat.webp({ quality: 92, alphaQuality: 100, effort: 6 })).toFile(SORTIE);
if (process.env.DECOR_PLEIN_CADRE) await sharp(fini, { raw: { width: COTE, height: COTE, channels: 3 } }).png().toFile(process.env.DECOR_PLEIN_CADRE);
console.log(`Décor écrit : ${SORTIE} (${COTE} px, flou ${FLOU}, clarté ${CLARTE})`);
