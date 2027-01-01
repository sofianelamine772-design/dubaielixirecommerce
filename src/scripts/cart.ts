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
/** Point Relais ou Locker Mondial Relay choisi par le client (seul mode de livraison). */
export type Delivery = { id: string; name: string; address: string; postcode: string; city: string; country: string };

export const shippingCost = () => (items.length === 0 || subtotal() >= site.shipping.freeFrom ? 0 : site.shipping.relayRate);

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

/* ---------- Conseil du panier ---------- */
type Offre = Omit<CartItem, 'qty'>;
type Conseil = { titre: string; texte: string; bouton: string; retirer: string[]; ajouter: Offre };
let offres: Record<'elixir' | 'roller' | 'kit' | 'duo', Offre> | null | undefined;
let conseilCourant: Conseil | null = null;

/**
 * Propose le kit ou le coffret quand il est plus avantageux que ce qui est dans le panier :
 * élixir seul ou roller seul → le kit ; élixir + roller → le kit (moins cher) ; le kit → le Duo (2ᵉ élixir, livraison offerte).
 * Tous les montants annoncés sont calculés, livraison comprise.
 */
function conseil(): Conseil | null {
  if (offres === undefined) {
    try {
      offres = JSON.parse(document.querySelector<HTMLElement>('[data-cart-tip]')?.dataset.offres || 'null');
    } catch {
      offres = null;
    }
  }
  if (!offres || !items.length) return null;
  const { elixir, roller, kit, duo } = offres;
  const a = (o: Offre) => items.some((i) => i.id === o.id);
  if (a(duo)) return null;

  const seuil = site.shipping.freeFrom;
  const avecPort = (sub: number) => sub + (sub >= seuil ? 0 : site.shipping.relayRate);
  const sub = subtotal();
  const apres = (retirer: Offre[], ajouter: Offre) => sub - retirer.reduce((n, o) => n + o.price, 0) + ajouter.price;
  const ecart = (retirer: Offre[], ajouter: Offre) => avecPort(apres(retirer, ajouter)) - avecPort(sub);

  if (a(kit)) {
    const d = ecart([kit], duo);
    if (d <= 0) return null;
    const portOffert = sub < seuil && apres([kit], duo) >= seuil;
    return {
      titre: portOffert ? `Un 2ᵉ élixir et la livraison offerte pour ${euro(d)} de plus` : `Un 2ᵉ élixir pour ${euro(d)} de plus`,
      texte: `${duo.name} : deux élixirs et le derma roller, ${euro(duo.price)}.`,
      bouton: 'Passer au Duo',
      retirer: [kit.id],
      ajouter: duo,
    };
  }
  const separes = `${euro(kit.price)} au lieu de ${euro(elixir.price + roller.price)}`;
  if (a(elixir) && a(roller)) {
    return {
      titre: `Prenez-les en kit : ${euro(elixir.price + roller.price - kit.price)} d’économie`,
      texte: `${kit.name} : le même élixir et le même roller, ${separes}.`,
      bouton: 'Passer au kit',
      retirer: [elixir.id, roller.id],
      ajouter: kit,
    };
  }
  if (a(elixir) || a(roller)) {
    const present = a(elixir) ? elixir : roller;
    const d = ecart([present], kit);
    if (d <= 0) return null;
    return {
      titre: a(elixir) ? `Ajoutez le derma roller pour ${euro(d)}` : `Ajoutez l’élixir pour ${euro(d)}`,
      texte: `${kit.name} : l’élixir et le roller réunis, ${separes}.`,
      bouton: 'Passer au kit',
      retirer: [present.id],
      ajouter: kit,
    };
  }
  return null;
}

/** Remplace les articles du conseil par le kit ou le coffret proposé. */
function appliquerConseil() {
  const c = conseilCourant;
  if (!c) return;
  for (const id of c.retirer) {
    const ligne = items.find((i) => i.id === id);
    if (ligne) ligne.qty -= 1;
  }
  items = items.filter((i) => i.qty > 0);
  add({ ...c.ajouter, qty: 1 });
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

  conseilCourant = conseil();
  all('[data-cart-tip]').forEach((el) => {
    const c = conseilCourant;
    el.hidden = !c;
    el.innerHTML = c
      ? `<p class="tip__titre">${esc(c.titre)}</p><p class="tip__texte">${esc(c.texte)}</p><button type="button" class="btn btn--sm" data-cart-swap>${esc(c.bouton)}</button>`
      : '';
  });

  document.dispatchEvent(new CustomEvent('cart:change'));
}

/* ---------- Tiroirs ---------- */
let lastFocus: HTMLElement | null = null;
let openedAt = -Infinity; // instant de la dernière ouverture d'un tiroir
const DOUBLE_CLIC = 500; // ms : le second clic d'un double-clic arrive dans ce délai

/** L'heure du geste lui-même, pas celle où la page a eu le temps de s'en occuper. */
function heureDuGeste(e: Event) {
  const maintenant = performance.now();
  return e.timeStamp > 0 && e.timeStamp <= maintenant ? e.timeStamp : maintenant;
}

export function openDrawer(id: string) {
  const drawer = document.getElementById(id);
  if (!drawer) return;
  closeDrawers(false);
  openedAt = performance.now();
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
export async function checkout(trigger: HTMLElement | undefined, delivery: Delivery) {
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

  // Double-clic sur « Ajouter » ou sur l'icône du panier : le second clic tombe sur le tiroir qui vient de s'ouvrir
  // (le fond sombre, « Supprimer », « Commander »…). Il ne compte pas : sinon le panier se referme aussitôt,
  // ou l'article à peine ajouté disparaît. En phase de capture, pour passer avant tout le reste.
  document.addEventListener(
    'click',
    (e) => {
      const t = e.target as HTMLElement;
      if (heureDuGeste(e) - openedAt < DOUBLE_CLIC && (t.closest?.('.drawer') || t.classList?.contains('scrim'))) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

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
    if (t.closest('[data-cart-swap]')) return appliquerConseil();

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

  // Les clics sur « Ajouter » arrivés avant ce script (gardés par le petit script de l'en-tête) : on les rejoue.
  const w = window as unknown as { __clicsTot?: HTMLElement[]; __finClicsTot?: () => void };
  w.__finClicsTot?.();
  const enAttente = (w.__clicsTot ?? []).filter((el) => el.isConnected);
  w.__clicsTot = undefined;
  document.querySelectorAll('[data-add][aria-busy]').forEach((el) => el.removeAttribute('aria-busy'));
  enAttente.forEach((el) => el.click());
}
