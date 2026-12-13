import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from 'astro:env/server';
import { site } from '../../config';
import { resolveCart, resolveDelivery } from '../../lib/order';

export const prerender = false;

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

/** Crée la page de paiement Stripe pour le panier envoyé, et renvoie son adresse. */
export const POST: APIRoute = async ({ request, url }) => {
  if (!STRIPE_SECRET_KEY) return json({ error: 'Le paiement n’est pas encore configuré.' }, 503);

  let cart, delivery;
  try {
    const body = await request.json();
    delivery = resolveDelivery(body?.delivery);
    cart = resolveCart(body?.items);
  } catch (e) {
    return json({ error: e instanceof Error && !(e instanceof SyntaxError) ? e.message : 'Demande invalide.' }, 400);
  }

  const relay = delivery;
  try {
    const stripe = new Stripe(STRIPE_SECRET_KEY);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale: 'fr',
      line_items: cart.lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: 'eur',
          unit_amount: l.unitCents,
          product_data: { name: `${l.name} ${l.label}`, ...(l.image ? { images: [l.image] } : {}) },
        },
      })),
      // Le Point Relais est déjà choisi : Stripe n'a pas à demander d'adresse de livraison.
      billing_address_collection: 'auto',
      phone_number_collection: { enabled: true },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            display_name: `Mondial Relay : ${relay.name}`.slice(0, 100),
            fixed_amount: { amount: cart.shippingCents, currency: 'eur' },
            delivery_estimate: { minimum: { unit: 'business_day', value: 2 }, maximum: { unit: 'business_day', value: 4 } },
          },
        },
      ],
      success_url: `${url.origin}/merci/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${url.origin}/commande/`,
      metadata: {
        boutique: site.name,
        livraison: 'relay',
        relais_id: relay.id,
        relais_nom: relay.name,
        relais_adresse: `${relay.address}, ${relay.postcode} ${relay.city}`,
      },
    });
    return json({ url: session.url });
  } catch (e) {
    console.error('[checkout] Stripe a échoué :', e);
    return json({ error: 'Le paiement est momentanément indisponible. Réessayez dans un instant.' }, 502);
  }
};
