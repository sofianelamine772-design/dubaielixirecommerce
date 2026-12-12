import { site } from '../config';
import { products, productImageJpg } from '../data/products';

export type ResolvedLine = { name: string; label: string; unitCents: number; qty: number; image?: string };

const MAX_LINES = 20;
const MAX_QTY = 20;

/**
 * Reconstruit le panier côté serveur à partir du catalogue.
 * Le navigateur n'envoie que des références et des quantités : les prix viennent d'ici,
 * jamais du visiteur.
 */
export type Delivery =
  | { mode: 'home' }
  | { mode: 'relay'; id: string; name: string; address: string; postcode: string; city: string; country: string };

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

/** Valide le mode de livraison envoyé par le navigateur. */
export function resolveDelivery(raw: unknown): Delivery {
  const d = (raw ?? {}) as Record<string, unknown>;
  if (d.mode !== 'relay') return { mode: 'home' };
  const relay = {
    mode: 'relay' as const,
    id: clean(d.id, 12),
    name: clean(d.name, 80),
    address: clean(d.address, 160),
    postcode: clean(d.postcode, 10),
    city: clean(d.city, 60),
    country: clean(d.country, 2).toUpperCase(),
  };
  if (!/^\d{3,8}$/.test(relay.id) || !relay.name || !/^\d{5}$/.test(relay.postcode) || !relay.city || relay.country !== 'FR') {
    throw new Error('Choisissez un Point Relais ou un Locker avant de payer.');
  }
  return relay;
}

export function resolveCart(input: unknown, mode: Delivery['mode'] = 'home'): { lines: ResolvedLine[]; subtotalCents: number; shippingCents: number } {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_LINES) throw new Error('Panier vide ou invalide.');

  const lines = input.map((raw): ResolvedLine => {
    const { slug, variantId, qty } = (raw ?? {}) as Record<string, unknown>;
    const product = products.find((p) => p.slug === slug);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) throw new Error('Un article du panier n’existe plus.');
    if (!Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > MAX_QTY) throw new Error('Quantité invalide.');
    return {
      name: product.name,
      label: variant.label,
      unitCents: Math.round(variant.price * 100),
      qty: qty as number,
      // Stripe n'affiche que de vraies photos (pas les visuels dessinés).
      image: product.image ? new URL(productImageJpg(product), site.url).href : undefined,
    };
  });

  const subtotalCents = lines.reduce((n, l) => n + l.unitCents * l.qty, 0);
  const rate = mode === 'relay' ? site.shipping.relayRate : site.shipping.flatRate;
  const shippingCents = subtotalCents >= Math.round(site.shipping.freeFrom * 100) ? 0 : Math.round(rate * 100);
  return { lines, subtotalCents, shippingCents };
}

const money = (cents: number | null | undefined, currency = 'eur') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: currency.toUpperCase() }).format((cents ?? 0) / 100);

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

type Address = { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null; country?: string | null };

/** Texte du message Telegram pour une commande payée (format HTML de Telegram). */
export function orderMessage(
  session: {
    id: string;
    livemode: boolean;
    currency?: string | null;
    amount_total?: number | null;
    amount_subtotal?: number | null;
    shipping_cost?: { amount_total?: number | null } | null;
    payment_intent?: unknown;
    metadata?: Record<string, string> | null;
    customer_details?: { name?: string | null; email?: string | null; phone?: string | null; address?: Address | null } | null;
    // Selon la version de l'API Stripe, l'adresse de livraison est à l'un ou l'autre endroit.
    shipping_details?: { name?: string | null; address?: Address | null } | null;
    collected_information?: { shipping_details?: { name?: string | null; address?: Address | null } | null } | null;
  },
  items: { description?: string | null; quantity?: number | null; amount_total?: number | null }[],
) {
  const cur = session.currency ?? 'eur';
  const ship = session.collected_information?.shipping_details ?? session.shipping_details;
  const c = session.customer_details;
  const a = ship?.address ?? c?.address;
  const shipCost = session.shipping_cost?.amount_total ?? 0;
  const m = session.metadata ?? {};
  const relay = m.livraison === 'relay';
  const pi = typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent as { id?: string } | null)?.id;
  const dash = pi ? `https://dashboard.stripe.com/${session.livemode ? '' : 'test/'}payments/${pi}` : null;

  return [
    `🛍 <b>Nouvelle commande ${esc(site.name)}</b>${session.livemode ? '' : ' (TEST)'}`,
    `<b>Total : ${money(session.amount_total, cur)}</b>`,
    '',
    ...items.map((i) => `• ${i.quantity ?? 1} × ${esc(i.description)} : ${money(i.amount_total, cur)}`),
    `Livraison ${relay ? 'Mondial Relay' : 'à domicile'} : ${shipCost === 0 ? 'offerte' : money(shipCost, cur)}`,
    '',
    `👤 ${esc(ship?.name ?? c?.name ?? 'Nom non renseigné')}`,
    c?.email ? `📧 ${esc(c.email)}` : '',
    c?.phone ? `📞 ${esc(c.phone)}` : '',
    relay
      ? `📦 <b>Point Relais n° ${esc(m.relais_id)}</b>\n     ${esc(m.relais_nom)}\n     ${esc(m.relais_adresse)}`
      : a ? `📍 ${esc([a.line1, a.line2].filter(Boolean).join(', '))}\n     ${esc([a.postal_code, a.city].filter(Boolean).join(' '))} ${esc(a.country)}` : '📍 Adresse non renseignée',
    '',
    dash ? `<a href="${dash}">Voir le paiement dans Stripe</a>` : `Session : ${esc(session.id)}`,
  ]
    .filter((l, i, arr) => l !== '' || arr[i - 1] !== '')
    .join('\n');
}

export async function sendTelegram(token: string, chatId: string, html: string) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!res.ok) throw new Error(`Telegram a refusé le message (${res.status}) : ${await res.text()}`);
}
