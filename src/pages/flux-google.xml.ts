/**
 * Catalogue pour Google Merchant Center (fiches gratuites dans l'onglet Shopping de Google).
 * Adresse à donner à Google : https://dubaielixir.com/flux-google.xml
 * Le fichier se refait tout seul à chaque mise en ligne, à partir du catalogue (src/data/products.ts).
 */
import type { APIRoute } from 'astro';
import { site } from '../config';
import { products, productImageJpg, categories } from '../data/products';

const abs = (p: string) => new URL(p, site.url).href;
const xml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);
const prix = (n: number) => `${n.toFixed(2)} EUR`;
const jpg = (p: string) => p.replace(/\.avif$/, '.jpg');

export const GET: APIRoute = () => {
  const articles = products.flatMap((p) =>
    p.variants.map((v) => {
      const url = abs(`/produits/${p.slug}/`);
      const principale = abs(productImageJpg(p));
      const autres = (p.gallery ?? []).map((g) => abs(jpg(g))).filter((g) => g !== principale);
      const rayon = categories.find((c) => c.id === p.category)?.label ?? 'Boutique';
      const port = v.price >= site.shipping.freeFrom ? 0 : site.shipping.relayRate;
      return `  <item>
    <g:id>${xml(`${p.slug}-${v.id}`.toUpperCase())}</g:id>
    <g:title>${xml(`${p.seoTitle} | ${site.name}`)}</g:title>
    <g:description>${xml(`${p.seoDescription} ${p.intro}`)}</g:description>
    <g:link>${xml(url)}</g:link>
    <g:image_link>${xml(principale)}</g:image_link>
${autres.map((g) => `    <g:additional_image_link>${xml(g)}</g:additional_image_link>`).join('\n')}
    <g:availability>in_stock</g:availability>
    <g:price>${prix(v.price)}</g:price>
    <g:brand>${xml(site.name)}</g:brand>
    <g:condition>new</g:condition>
    <g:identifier_exists>no</g:identifier_exists>
    <g:product_type>${xml(`Soins cheveux et barbe > ${rayon}`)}</g:product_type>
    <g:is_bundle>${p.category === 'coffrets' ? 'yes' : 'no'}</g:is_bundle>
    <g:shipping>
      <g:country>FR</g:country>
      <g:service>Point Relais Mondial Relay</g:service>
      <g:price>${prix(port)}</g:price>
    </g:shipping>
  </item>`;
    }),
  );

  const flux = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>${xml(site.name)}</title>
  <link>${xml(site.url)}</link>
  <description>${xml(site.tagline)}</description>
${articles.join('\n')}
</channel>
</rss>
`;
  return new Response(flux, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
