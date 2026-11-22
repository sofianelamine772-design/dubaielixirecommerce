import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from 'astro:env/server';
import { orderMessage, sendTelegram } from '../../lib/order';

export const prerender = false;

const text = (body: string, status = 200) => new Response(body, { status });

/**
 * Stripe appelle cette adresse quand un paiement aboutit.
 * On vérifie que l'appel vient bien de Stripe, puis on envoie la commande sur Telegram.
 * En cas d'échec on répond en erreur : Stripe réessaie tout seul pendant plusieurs jours.
 */
export const POST: APIRoute = async ({ request }) => {
  if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET) return text('Stripe non configuré', 503);

  const stripe = new Stripe(STRIPE_SECRET_KEY);
  const signature = request.headers.get('stripe-signature');
  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature ?? '', STRIPE_WEBHOOK_SECRET);
  } catch {
    return text('Signature invalide', 400);
  }

  const paidEvents = ['checkout.session.completed', 'checkout.session.async_payment_succeeded'];
  if (!paidEvents.includes(event.type)) return text('ignoré');

  const session = event.data.object as Stripe.Checkout.Session;
  // Paiement différé pas encore encaissé : on attend l'événement suivant.
  if (session.payment_status !== 'paid') return text('en attente de paiement');

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error('[webhook] Commande payée mais Telegram non configuré :', session.id);
    return text('Telegram non configuré', 500);
  }

  try {
    const items = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
    await sendTelegram(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, orderMessage(session, items.data));
  } catch (e) {
    console.error('[webhook] Envoi de la commande impossible :', session.id, e);
    return text('Échec de la notification', 500);
  }

  return text('ok');
};
