import { site } from '../config';
import { productImageJpg, type Product } from '../data/products';

const abs = (p: string) => new URL(p, site.url).href;

export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export const productSchema = (p: Product) => {
  const url = abs(`/produits/${p.slug}/`);
  const nextYear = new Date(new Date().getFullYear() + 1, 0, 1).toISOString().slice(0, 10);
  return {
    '@type': 'Product',
    '@id': `${url}#produit`,
    name: `${p.name} Dubai Elixir`,
    description: p.seoDescription,
    image: [abs(productImageJpg(p))],
    url,
    category: p.category === 'accessoires' ? 'Accessoires barbe et cheveux' : 'Soins cheveux et barbe',
    brand: { '@type': 'Brand', name: site.name },
    offers: p.variants.map((v) => ({
      '@type': 'Offer',
      name: `${p.name} ${v.label}`,
      sku: `${p.slug}-${v.id}`.toUpperCase(),
      url,
      price: v.price.toFixed(2),
      priceCurrency: 'EUR',
      priceValidUntil: nextYear,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': `${site.url}/#organisation` },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: (v.price >= site.shipping.freeFrom ? 0 : site.shipping.relayRate).toFixed(2),
          currency: 'EUR',
        },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'FR' },
      },
    })),
  };
};
