import { site, euro } from '../config';

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  image: string;
};

const KEY = 'dubaielixir-panier-v1';
const MAX_QTY = 20;

function read(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((i) => i && i.id && i.qty > 0 && Number.isFinite(i.price)) : [];
  } catch {
    return [];
  }
}

let items: CartItem[] = read();

const esc = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const getItems = () => items;
export const count = () => items.reduce((n, i) => n + i.qty, 0);
export const subtotal = () => items.reduce((n, i) => n + i.price * i.qty, 0);
export type DeliveryMode = 'relay' | 'home';
export type Delivery =
  | { mode: 'home' }
  | { mode: 'relay'; id: string; name: string; address: string; postcode: string; city: string; country: string };

// Sans choix du client, on affiche le tarif le moins cher (Point Relais).
let deliveryMode: DeliveryMode = 'relay';
export function setDeliveryMode(mode: DeliveryMode) {
  deliveryMode = mode;
  render();
}
export const shippingCost = () =>
  items.length === 0 || subtotal() >= site.shipping.freeFrom
    ? 0
    : deliveryMode === 'relay'
      ? site.shipping.relayRate
      : site.shipping.flatRate;

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* stockage indisponible (navigation privée) : le panier vit le temps de la page */
  }
  render();
}

export function add(item: CartItem) {
  const found = items.find((i) => i.id === item.id);
  if (found) found.qty = Math.min(MAX_QTY, found.qty + item.qty);
  else items.push({ ...item, qty: Math.min(MAX_QTY, item.qty) });
  save();
}
export function setQty(id: string, qty: number) {
  if (qty <= 0) items = items.filter((i) => i.id !== id);
  else items = items.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i));
  save();
}
export function clear() {
  items = [];
  save();
}

function lineHtml(i: CartItem) {
  const url = `/produits/${encodeURIComponent(i.slug)}/`;
  return `<li class="line">
    <a class="line__img" href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(i.image)}" alt="" width="84" height="105" loading="lazy"></a>
    <div>
      <div class="line__top">
        <div><a class="line__name" href="${url}">${esc(i.name)}</a><div class="line__var">${esc(i.variant)}</div></div>
        <div class="line__price">${euro(i.price * i.qty)}</div>
      </div>
      <div class="line__bottom">
        <div class="qty" role="group" aria-label="Quantité pour ${esc(i.name)}">
          <button type="button" data-qty="${esc(i.id)}" data-delta="-1" aria-label="Retirer un">−</button>
          <output aria-live="polite">${i.qty}</output>
          <button type="button" data-qty="${esc(i.id)}" data-delta="1" aria-label="Ajouter un">+</button>
        </div>
        <button type="button" class="line__remove" data-remove="${esc(i.id)}">Supprimer</button>
      </div>
    </div>
  </li>`;
}

export function render() {
  const n = count();
  const sub = subtotal();
  const all = <T extends HTMLElement>(sel: string) => document.querySelectorAll<T>(sel);

  all('[data-cart-count]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
  all('[data-cart-label]').forEach((el) =>
    el.setAttribute('aria-label', n ? `Ouvrir le panier, ${n} article${n > 1 ? 's' : ''}` : 'Ouvrir le panier'),
  );
  all('[data-cart-lines]').forEach((el) => (el.innerHTML = items.map(lineHtml).join('')));
  all('[data-cart-empty]').forEach((el) => (el.hidden = n > 0));
  all('[data-cart-filled]').forEach((el) => (el.hidden = n === 0));
  all('[data-cart-subtotal]').forEach((el) => (el.textContent = euro(sub)));
  all('[data-cart-shipping]').forEach((el) => (el.textContent = shippingCost() === 0 ? 'Offerte' : euro(shippingCost())));
  all('[data-cart-total]').forEach((el) => (el.textContent = euro(sub + shippingCost())));

  const left = site.shipping.freeFrom - sub;
  all('[data-ship-text]').forEach((el) => {
    el.innerHTML =
      left > 0
        ? `Plus que <strong>${euro(left)}</strong> pour la livraison offerte`
        : '<strong>Livraison offerte</strong> sur cette commande ✦';
  });
  all('[data-ship-bar]').forEach((el) => (el.style.width = `${Math.min(100, (sub / site.shipping.freeFrom) * 100)}%`));

  document.dispatchEvent(new CustomEvent('cart:change'));
}

/* ---------- Tiroirs ---------- */
let lastFocus: HTMLElement | null = null;

export function openDrawer(id: string) {
  const drawer = document.getElementById(id);
  if (!drawer) return;
  closeDrawers(false);
  lastFocus = document.activeElement as HTMLElement | null;
  drawer.classList.add('is-open');
  drawer.removeAttribute('inert');
  document.querySelector('.scrim')?.classList.add('is-on');
  document.body.classList.add('is-locked');
  drawer.querySelector<HTMLElement>('[data-drawer-close]')?.focus({ preventScroll: true });
}

export function closeDrawers(restoreFocus = true) {
  document.querySelectorAll('.drawer.is-open').forEach((d) => {
    d.classList.remove('is-open');
    d.setAttribute('inert', '');
  });
  document.querySelector('.scrim')?.classList.remove('is-on');
  document.body.classList.remove('is-locked');
  if (restoreFocus) lastFocus?.focus({ preventScroll: true });
}

function toast(msg: string) {
  const el = document.querySelector<HTMLElement>('.toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-on');
  window.setTimeout(() => el.classList.remove('is-on'), 3200);
}

/* ---------- Paiement Stripe ---------- */
const busyLabels = new WeakMap<HTMLElement, string>();
function setBusy(el: HTMLElement | undefined, on: boolean) {
  if (!el) return;
  if (on) {
    busyLabels.set(el, el.innerHTML);
    el.classList.add('is-busy');
    el.setAttribute('aria-busy', 'true');
    el.textContent = 'Redirection…';
  } else if (busyLabels.has(el)) {
    el.innerHTML = busyLabels.get(el)!;
    el.classList.remove('is-busy');
    el.removeAttribute('aria-busy');
  }
}

let paying = false;
/** Envoie le panier au serveur, qui crée la page de paiement Stripe, puis y redirige. */
export async function checkout(trigger?: HTMLElement, delivery: Delivery = { mode: 'home' }) {
  if (paying || !items.length) return;
  paying = true;
  const errors = document.querySelectorAll<HTMLElement>('[data-checkout-error]');
  errors.forEach((e) => (e.hidden = true));
  setBusy(trigger, true);
  try {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map((i) => ({ slug: i.slug, variantId: i.id.slice(i.slug.length + 1), qty: i.qty })),
        delivery,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error || 'Le paiement est indisponible pour le moment.');
    window.location.href = data.url;
  } catch (e) {
    const msg = e instanceof TypeError ? 'Connexion impossible. Vérifiez votre réseau et réessayez.' : (e as Error).message;
    errors.forEach((el) => {
      el.textContent = msg;
      el.hidden = false;
    });
    if (!errors.length) toast(msg);
    setBusy(trigger, false);
    paying = false;
  }
}

let ready = false;
export function initCart() {
  if (ready) return;
  ready = true;

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;

    const addBtn = t.closest<HTMLElement>('[data-add]');
    if (addBtn) {
      e.preventDefault();
      const d = addBtn.dataset;
      const qtyInput = addBtn.closest('form')?.querySelector<HTMLInputElement>('[name="quantite"]');
      const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10) || 1);
      add({
        id: `${d.slug}:${d.variantId}`,
        slug: d.slug!,
        name: d.name!,
        variant: d.variantLabel!,
        price: Number(d.price),
        image: d.image!,
        qty,
      });
      if (d.then === 'checkout') window.location.href = '/commande/';
      else if (document.getElementById('cart-drawer')) openDrawer('cart-drawer');
      else toast('Ajouté au panier');
      return;
    }

    const q = t.closest<HTMLElement>('[data-qty]');
    if (q) {
      const item = items.find((i) => i.id === q.dataset.qty);
      if (item) setQty(item.id, item.qty + Number(q.dataset.delta));
      return;
    }
    const rm = t.closest<HTMLElement>('[data-remove]');
    if (rm) return setQty(rm.dataset.remove!, 0);

    const opener = t.closest<HTMLElement>('[data-drawer-open]');
    if (opener) {
      e.preventDefault();
      return openDrawer(opener.dataset.drawerOpen!);
    }
    if (t.closest('[data-drawer-close]') || t.classList.contains('scrim')) closeDrawers();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.querySelector('.drawer.is-open')) closeDrawers();
  });

  // Un autre onglet a modifié le panier.
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      items = read();
      render();
    }
  });
  // Retour arrière du navigateur : la page sort du cache avec un panier périmé.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      // Retour depuis Stripe : on rend la main aux boutons « Commander ».
      paying = false;
      document.querySelectorAll<HTMLElement>('.is-busy').forEach((el) => setBusy(el, false));
      items = read();
      render();
    }
  });

  render();
}
