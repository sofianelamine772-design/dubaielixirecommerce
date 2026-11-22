// Fabrique les visuels produits à partir des vraies photos.  Usage : npm run photos
// Entrée : src/assets/photos/*.png   Sortie : public/produits/*.jpg
import sharp from 'sharp';
import { backdropSvg, roller, defs } from '../src/lib/bottle.ts';

const W = 1000, H = 1250;
const src = (n: string) => new URL(`../src/assets/photos/${n}.png`, import.meta.url).pathname;
const out = (n: string) => new URL(`../public/produits/${n}.jpg`, import.meta.url).pathname;
const save = (img: sharp.Sharp, name: string) => img.jpeg({ quality: 84, mozjpeg: true }).toFile(out(name)).then((i) => console.log(name, `${Math.round(i.size / 1024)} Ko`));

const backdrop = (slug: string) => sharp(Buffer.from(backdropSvg(slug, '#d4a537')), { density: 144 }).resize(W, H);
const flacon = async (height: number) => sharp(await sharp(src('flacon')).trim().toBuffer()).resize({ height }).toBuffer();
const shadow = (cx: number, rx: number) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><radialGradient id="s"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="1128" rx="${rx}" ry="26" fill="url(#s)"/></svg>`);
const meta = async (b: Buffer) => (await sharp(b).metadata()).width!;

// Flacon seul
{
  const f = await flacon(1000);
  const w = await meta(f);
  await save(backdrop('elixir-de-pousse').composite([{ input: shadow(500, 230) }, { input: f, left: Math.round((W - w) / 2), top: 132 }]), 'elixir-de-pousse');
}
// Duo : deux flacons
{
  const f = await flacon(860);
  const w = await meta(f);
  await save(backdrop('duo-rituel').composite([
    { input: shadow(330, 190) }, { input: shadow(670, 190) },
    { input: f, left: Math.round(330 - w / 2), top: 270 },
    { input: f, left: Math.round(670 - w / 2), top: 270 },
  ]), 'duo-rituel');
}
// Kit : flacon + derma roller dessiné
{
  const f = await flacon(900);
  const w = await meta(f);
  const r = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000"><defs>${defs('kit')}</defs>${roller('kit')}</svg>`), { density: 144 }).resize(760, 950).toBuffer();
  await save(backdrop('kit-pousse-complet').composite([
    { input: shadow(350, 200) },
    { input: f, left: Math.round(350 - w / 2), top: 232 },
    { input: r, left: 360, top: 262 },
  ]), 'kit-pousse-complet');
}
// Photos d'ambiance recadrées en 4:5 pour les galeries (left = part de la largeur ignorée à gauche)
for (const [name, file, left] of [['ambiance-salon', 'salon', 0.12], ['ambiance-marbre', 'marbre', 0.14], ['ambiance-miroir', 'miroir', 0.02], ['ambiance-soin', 'soin', 0.1]] as const) {
  const m = await sharp(src(file)).metadata();
  const cw = Math.round(m.height! * 0.8);
  await save(sharp(src(file)).extract({ left: Math.min(Math.round(m.width! * left), m.width! - cw), top: 0, width: cw, height: m.height! }).resize(W, H), name);
}
// Image de partage (réseaux sociaux)
await sharp(src('marbre')).resize(1200, 630, { fit: 'cover', position: 'centre' }).jpeg({ quality: 84, mozjpeg: true }).toFile(new URL('../public/og-default.jpg', import.meta.url).pathname);
console.log('og-default.jpg');
