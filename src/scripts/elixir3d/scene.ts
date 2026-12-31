/**
 * La scène de l'accueil : le flacon 3D qui flotte dans le hero, puis la vue plein écran
 * où il vient au centre, s'ouvre, et où le nom du produit défile derrière lui.
 *
 * Une seule toile sert aux deux vues. Fermée, elle est transparente et posée sur le hero ;
 * ouverte, elle couvre l'écran et dessine elle-même son fond. Tout dépend d'une seule
 * valeur, la progression (0 = fermé, 1 = ouvert) : l'animation se rejoue donc à l'envers
 * pour refermer, et peut s'inverser en cours de route.
 */
import * as THREE from 'three';
import { createFlacon, CADRES } from './flacon';
import { createStudioEnvironment } from './studio';
import { createFond } from './fond';
import { createAmbiance } from './ambiance';
import { PX, BASE, AXE, PHOTO } from './cotes';

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  /** Image du flacon dans le hero : la 3D se cale dessus, au pixel près. */
  ancre: HTMLElement;
  /** Zone du panneau où doit tenir le flacon ouvert et son bouchon. */
  zone: HTMLElement;
  /** Colonne de texte du panneau : quand elle est à côté du flacon, les lettres géantes s'effacent dessous. */
  colonne?: HTMLElement;
  /** Adresses des textures : photo d'habillage, couleur et forme des inscriptions dorées. */
  photo: string;
  dorure: string;
  masque: string;
  /** Texte des lettres géantes. */
  texte: string;
  quality: 'high' | 'low';
  /** Le visiteur a demandé moins d'animations : tout est posé d'un coup, sans mouvement. */
  reduit: boolean;
  /** Ouverture ou fermeture terminée. */
  onFin?(ouvert: boolean): void;
  /** La carte graphique a lâché : la page doit repasser sur l'image fixe. */
  onPerte?(): void;
}

export interface ShowcaseScene {
  ouvrir(): void;
  fermer(): void;
  /** Le pointeur est sur le flacon (vue fermée). */
  survol(on: boolean): void;
  /** Tourner le flacon à la main (vue ouverte). */
  saisir(): void;
  tourner(dx: number): void;
  lacher(): void;
  /** La mise en page a changé : la scène se recale à la prochaine image. */
  recaler(): void;
  /** Pour les captures de vérification : fige la scène à une progression et un instant donnés. */
  figer(progression: number, instant?: number): void;
  readonly progression: number;
  dispose(): void;
}

const FOV = 24;
const TAN = Math.tan((FOV * Math.PI) / 360);
const TAU = Math.PI * 2;
/** Hauteur visée par l'objectif : le milieu du flacon. */
const Y_MILIEU = 1.45;
const DUREE_OUVRE = 3.2;
const DUREE_FERME = 1.8;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const smooth = (v: number) => v * v * (3 - 2 * v);
const doux = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

export async function createShowcaseScene(o: SceneOptions): Promise<ShowcaseScene> {
  const { canvas } = o;
  const fin = o.quality === 'high';
  // Sans carte graphique (rendu logiciel), la 3D ramerait : le navigateur refuse alors, et la page garde la photo.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.setClearColor(0x000000, 0);
  // « Neutral » ne touche pas aux tons sombres : le fond vu à travers le verre garde sa couleur.
  renderer.toneMapping = THREE.NeutralToneMapping;
  // Ce qu'on voit à travers le verre n'a pas besoin de toute la finesse de l'écran : la passe de réfraction coûte près de trois fois moins.
  renderer.transmissionResolutionScale = 0.6;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80);

  const police = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim() || 'sans-serif';
  const charger = (url: string) => new THREE.TextureLoader().loadAsync(url);
  const [photo, dorure, masque] = await Promise.all([
    charger(o.photo),
    charger(o.dorure),
    charger(o.masque),
    document.fonts.load(`600 64px ${police}`, o.texte).catch(() => undefined),
  ]).catch((erreur) => {
    // Une image manque : la page va garder la photo. On rend d'abord à la carte graphique ce qu'on lui a pris.
    scene.environment?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw erreur;
  });

  const flacon = createFlacon({ photo, dorure, masque, quality: o.quality });
  const fond = createFond({ texte: o.texte, police, quality: o.quality });
  const ambiance = createAmbiance({ quality: o.quality, levre: flacon.dims.levre });
  scene.add(fond.mesh, flacon.root, ambiance.root);

  /* ---------- État ---------- */
  let P = 0, cible = 0; // progression maîtresse : 0 = fermé, 1 = ouvert
  let enRoute = false; // une ouverture ou une fermeture est demandée, la page attend d'être prévenue de son arrivée
  let temps = 0, dernier = 0;
  let vie = 0; // l'animation de repos monte en douceur une fois la 3D affichée
  let survol = 0, survolCible = 0;
  let px = 0, py = 0, pxCible = 0, pyCible = 0; // pointeur, de -1 à 1
  let rot = 0, vitesse = 0, saisi = false, calme = 9; // rotation à la main
  let defil = 0; // défilement des lettres géantes, en hauteurs de lettres
  let L = 0, H = 0; // taille de la toile, en pixels CSS
  let dpr = 1;
  // Si la carte graphique peine quand le verre est à l'image, on calcule moins de points (deux crans au plus).
  // Ce rabais ne vaut que pour la vue ouverte : refermé, le flacon du hero retrouve toute sa finesse.
  let rabais = 1, applique = 1, adaptable = true;
  let cadence = 1 / 60; // intervalle normal entre deux images, relevé scène légère (30 par seconde sur un téléphone en économie d'énergie)
  let moyenne = cadence, compte = 0, reference = 0, releves = 0;
  let sale = true, compteur = 0, besoin = 2;
  let visible = true, raf = 0, mort = false, fige = false;
  const ferme = { x: 0, y: 0, s: 100, ok: false };
  const ouvert = { x: 0, y: 0, s: 100, ok: false, etroit: false, colonne: 0 };
  // Cadrage de recul, quand la pipette est entièrement sortie : tout doit tenir entre le plafond et le sol.
  const recul = { s: 100, y: 0, plafond: 0 };
  /** Hauteur à faire tenir à l'écran, pipette sortie (avec un peu d'air pour le flottement). */
  const HAUT_SORTIE = flacon.dims.sortie + 0.03;

  /* ---------- Mesures : où dessiner le flacon ---------- */
  function mesurer() {
    const c = canvas.getBoundingClientRect();
    if (c.width < 2 || c.height < 2) return;
    const facteur = cible === 1 || P > 0 ? rabais : 1;
    if (c.width !== L || c.height !== H || facteur !== applique) {
      L = c.width;
      H = c.height;
      applique = facteur;
      // Netteté plafonnée : inutile de calculer plus de points que l'écran n'en montre, ou que la machine n'en supporte.
      dpr = Math.max(0.75, Math.min(window.devicePixelRatio || 1, fin ? 2 : 1.75, Math.sqrt((fin ? 3.4e6 : 1.7e6) / (L * H))) * facteur);
      renderer.setPixelRatio(dpr);
      renderer.setSize(L, H, false);
    }
    const a = o.ancre.getBoundingClientRect();
    if (a.height > 2) {
      const k = a.height / PHOTO.hauteur; // pixels d'écran par pixel de photo
      ferme.s = k / PX;
      ferme.x = a.left - c.left + AXE * k;
      ferme.y = a.top - c.top + BASE * k;
      ferme.ok = true;
    }
    const z = o.zone.getBoundingClientRect();
    if (z.width > 2 && z.height > 2) {
      // Le bouchon ne passe devant le flacon (et ses inscriptions) que si la place manque vraiment sur le côté.
      const etroit = z.width < z.height * 0.62;
      const cadre = CADRES[etroit ? 'etroit' : 'large'];
      const s = Math.min(z.width / (cadre.x1 - cadre.x0), z.height / (cadre.y1 - cadre.y0));
      ouvert.s = s;
      ouvert.x = z.left - c.left + z.width / 2 - (s * (cadre.x0 + cadre.x1)) / 2;
      ouvert.y = z.top - c.top + z.height / 2 + (s * (cadre.y0 + cadre.y1)) / 2;
      ouvert.etroit = etroit;
      ouvert.ok = true;
      flacon.setPose(etroit ? 'etroit' : 'large');
      // Le texte est-il à côté du flacon (grand écran) ou en dessous (téléphone) ?
      const t = o.colonne?.getBoundingClientRect();
      const dessous = !!t && t.width > 2 && t.top >= z.bottom - 8;
      ouvert.colonne = t && t.width > 2 && !dessous && t.right < z.left + z.width * 0.6 ? t.right - c.left : 0;
      // Plafond : le haut de l'écran. Sol : le bas de l'écran, ou le haut du texte quand il est en dessous
      // (le flacon ne passe jamais derrière lui).
      recul.plafond = Math.max(12, H * 0.025);
      const sol = dessous ? z.bottom - c.top : H - recul.plafond;
      recul.s = Math.min(s, (sol - recul.plafond) / HAUT_SORTIE);
      recul.y = Math.max(ouvert.y, recul.plafond + HAUT_SORTIE * recul.s);
    }
  }

  /* ---------- Une image ---------- */
  function dessiner(dt: number) {
    if (!ferme.ok) return;
    const vol = doux(seg(P, 0, 0.36)); // trajet du hero vers le centre
    const tour = doux(seg(P, 0, 0.42)); // un tour complet sur lui-même pendant le trajet
    const voileFond = seg(P, 0, 0.1);
    const voileHalo = smooth(seg(P, 0.06, 0.42));
    const voileLettres = smooth(seg(P, 0.18, 0.52));
    const ouvre = seg(P, 0.3, 1); // dévissage, sortie de la pipette, pose du bouchon
    const gouttes = seg(P, 0.5, 0.9);

    vie = o.reduit ? 0 : Math.min(1, vie + dt / 1.6);
    const repos = smooth(vie) * (1 - vol);
    if (o.reduit) {
      // Sans animations, rien ne glisse : le survol s'applique d'un coup et le flacon ne suit pas le pointeur.
      survol = survolCible;
      px = py = 0;
    } else {
      survol += (survolCible - survol) * Math.min(1, dt * 7);
      px += (pxCible - px) * Math.min(1, dt * 3.5);
      py += (pyCible - py) * Math.min(1, dt * 3.5);
    }

    // Rotation à la main : elle garde son élan, puis le flacon revient montrer ses inscriptions.
    if (!saisi) {
      rot += vitesse * dt;
      vitesse *= Math.pow(0.03, dt);
      calme += dt;
      if (calme > 1.8 || cible === 0) rot += (Math.round(rot / TAU) * TAU - rot) * Math.min(1, dt * 2.4);
    }

    const leve = survol * (1 - vol);
    const balance = Math.sin(temps * 0.5) * 0.36 * repos + Math.sin(temps * 0.4) * 0.07 * vol * smooth(vie);
    flacon.corps.rotation.y = balance + px * (0.2 * repos + 0.1 * vol) + tour * TAU + rot * vol;
    // Le flacon penche et flotte autour de son milieu, pas de sa base.
    const roulis = (-0.13 + Math.sin(temps * 0.6) * 0.02) * repos * (1 - leve * 0.6);
    const echelle = 1 + leve * 0.035;
    flacon.root.rotation.set(py * 0.035 * repos, 0, roulis);
    flacon.root.scale.setScalar(echelle);
    flacon.root.position.set(
      Y_MILIEU * Math.sin(roulis),
      Y_MILIEU * (1 - Math.cos(roulis)) - Y_MILIEU * (echelle - 1) + Math.sin(temps * 0.8) * 0.035 * smooth(vie) * (1 - vol * 0.6) + leve * 0.05,
      0,
    );

    flacon.setOpen(ouvre);
    flacon.update(temps);

    // Placement à l'écran : du cadre du hero à celui du panneau.
    const but = ouvert.ok ? ouvert : ferme;
    let s = Math.exp(Math.log(ferme.s) * (1 - vol) + Math.log(but.s) * vol);
    const ox = ferme.x + (but.x - ferme.x) * vol;
    let oy = ferme.y + (but.y - ferme.y) * vol - Math.sin(Math.PI * vol) * 0.03 * H;

    // Quand la pipette sort, l'objectif recule pour la garder entière à l'image, puis revient quand le bouchon
    // redescend se poser. Le recul suit la hauteur du bouchon, avec de l'avance : il ne touche jamais le haut de l'écran.
    if (ouvert.ok && ouvre > 0) {
      const u = clamp01((flacon.sommet - flacon.dims.height) / (HAUT_SORTIE - flacon.dims.height));
      const libre = (oy - recul.plafond) / s; // hauteur qui tient déjà à l'image
      const requis = libre < HAUT_SORTIE ? clamp01((flacon.sommet + 0.03 - libre) / (HAUT_SORTIE - libre)) : 0;
      const suit = Math.max(smooth(Math.min(1, u * 1.3)), requis);
      if (suit > 0) {
        // Mélange « en hauteur visible » : à mi-chemin, c'est exactement la hauteur à mi-chemin qui tient à l'écran.
        const visible = ((1 - suit) * (oy - recul.plafond)) / s + (suit * (recul.y - recul.plafond)) / recul.s;
        s = 1 / ((1 - suit) / s + suit / recul.s);
        oy = recul.plafond + visible * s;
      }
    }

    // Objectif : toujours face au flacon. C'est l'image qu'on décale (comme un objectif à décentrement),
    // si bien que le flacon garde le même aspect où qu'il soit à l'écran.
    const dist = H / s / (2 * TAN);
    const parX = px * (0.1 * (1 - vol) + 0.42 * vol);
    const parY = -py * (0.05 * (1 - vol) + 0.22 * vol);
    camera.position.set(parX, Y_MILIEU + parY, dist);
    camera.near = Math.max(0.2, dist - 7);
    camera.far = dist + 40;
    camera.aspect = L / H;
    camera.setViewOffset(L, H, L / 2 - parX * s - ox, H / 2 + parY * s - (oy - Y_MILIEU * s), L, H);

    // Fond, lettres géantes, poussière et gouttes.
    const bandeH = Math.min(s * 1.28, H * 0.42);
    const elan = cible === 1 ? 1 - smooth(seg(P, 0.18, 0.8)) : 0;
    // Le défilement se compte en hauteurs de lettres, pas en pixels, et il n'avance que si les lettres sont à l'image :
    // quand l'objectif recule puis revient, elles grossissent autour du flacon sans se mettre à courir.
    if (voileLettres > 0) defil += dt * (0.13 + 1.5 * elan);
    fond.set({
      largeur: L, hauteur: H,
      cx: ox, cy: oy - 1.4 * s,
      rayon: 2.6 * s,
      bandeY: oy - 1.2 * s, bandeH,
      fond: voileFond, halo: voileHalo, lettres: voileLettres,
      defil,
      ancre: but.x,
      colonne: ouvert.colonne,
    });
    ambiance.update({
      temps,
      presence: smooth(vie) * (0.55 + 0.45 * vol) + (o.reduit ? 0.5 + 0.5 * vol : 0),
      gouttes,
      etroit: ouvert.etroit,
      projection: (H * dpr) / (2 * TAN),
      mise: dist,
    });
    renderer.render(scene, camera);
  }

  function image(maintenant: number) {
    raf = 0;
    if (mort) return;
    const t = maintenant / 1000;
    const ecart = dernier ? t - dernier : 0.016;
    const dt = fige ? 0 : Math.min(0.05, ecart);
    dernier = t;
    temps += dt;
    if (!fige && !o.reduit && ecart < 0.25) {
      // Vue fermée, la scène est légère : on y relève le rythme normal de l'écran. Pas pendant le trajet du flacon :
      // la toile couvre déjà l'écran, et un appareil à la peine y passerait pour un appareil au rythme lent.
      if (P === 0 && cible === 0) { cadence += (ecart - cadence) * 0.08; releves++; }
      if (P <= 0.3) {
        moyenne = cadence;
        compte = 0;
      } else if (adaptable) {
        moyenne += (ecart - moyenne) * 0.1;
        if (++compte >= 45) {
          // Bilan toutes les 45 images. Nettement plus lent que le rythme normal : on dessine avec moins de points.
          // Si cela n'a rien changé, ce n'est pas la finesse qui freine : on la rend et on n'y touche plus.
          compte = 0;
          if (reference && moyenne > reference * 0.9) { rabais /= 0.8; adaptable = false; sale = true; }
          // Trop lent : sous 25 images par seconde, ou nettement sous le rythme normal de l'écran quand il a pu être relevé
          // (page ouverte directement sur la vue : il ne l'a pas été).
          else if ((moyenne > 0.04 || (releves >= 30 && moyenne > Math.max(0.022, cadence * 1.3))) && rabais > 0.7) { reference = moyenne; rabais *= 0.8; sale = true; }
          else reference = 0;
        }
      }
    }
    if (!fige) {
      if (P !== cible) {
        if (o.reduit) P = cible;
        else {
          const pas = dt / (cible > P ? DUREE_OUVRE : DUREE_FERME);
          P = cible > P ? Math.min(cible, P + pas) : Math.max(cible, P - pas);
        }
      }
      // Arrivée : la page est prévenue une fois, même si rien n'a eu le temps de bouger (ouvrir puis fermer dans la foulée).
      if (enRoute && P === cible) {
        enRoute = false;
        o.onFin?.(cible === 1); // la page remet la toile à sa place : il faut remesurer avant de dessiner
        sale = true;
      }
    }
    if (sale || compteur++ % 30 === 0) {
      mesurer();
      sale = false;
    }
    dessiner(dt);
    if (besoin > 0) besoin--;
    // Une seule boucle : si quelqu'un a déjà redemandé une image pendant celle-ci, on n'en programme pas une seconde.
    if (!doitContinuer()) dernier = 0;
    else if (!raf) raf = requestAnimationFrame(image);
  }

  const enMouvement = () => P !== cible || enRoute || saisi || Math.abs(vitesse) > 0.01 || besoin > 0;
  function doitContinuer() {
    if (mort || document.hidden) return false;
    if (fige) return besoin > 0;
    if (P === 0 && cible === 0 && !visible) return false; // hero hors de l'écran : on ne calcule rien
    return o.reduit ? enMouvement() : true;
  }
  function reveiller() {
    besoin = Math.max(besoin, 2);
    if (!raf && !mort && !document.hidden) raf = requestAnimationFrame(image);
  }

  /* ---------- Écoutes ---------- */
  const fins: (() => void)[] = [];
  const ecoute = <K extends keyof WindowEventMap>(cible_: Window | Document | HTMLElement, type: K | string, fn: (e: any) => void, opt?: AddEventListenerOptions) => {
    cible_.addEventListener(type, fn, opt);
    fins.push(() => cible_.removeEventListener(type, fn, opt));
  };
  ecoute(window, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pxCible = (e.clientX / window.innerWidth) * 2 - 1;
    pyCible = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  ecoute(window, 'resize', () => { sale = true; reveiller(); });
  ecoute(document, 'visibilitychange', () => { if (!document.hidden) reveiller(); });
  ecoute(canvas, 'webglcontextlost', (e: Event) => { e.preventDefault(); o.onPerte?.(); });
  ecoute(canvas, 'webglcontextrestored', () => { scene.environment = createStudioEnvironment(renderer); sale = true; reveiller(); });
  const tailles = new ResizeObserver(() => { sale = true; reveiller(); });
  tailles.observe(canvas);
  tailles.observe(o.ancre);
  tailles.observe(o.zone);
  const vue = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) reveiller(); }, { rootMargin: '120px' });
  vue.observe(canvas);

  mesurer();
  // Échauffement : deux images de la vue ouverte, que personne ne voit (la toile est encore cachée), pour que la carte
  // graphique prépare tout de suite le verre, l'huile et le fond (plein, puis en fondu). Sans elles, l'animation accroche.
  for (const p of [1, 0.05, 0]) {
    P = p;
    dessiner(0);
  }
  reveiller();

  return {
    ouvrir() {
      cible = 1; enRoute = true; calme = 9; sale = true;
      // Sans animations, le flacon ne revient pas de lui-même montrer ses inscriptions : il repart de face à chaque ouverture.
      if (o.reduit) { rot = 0; vitesse = 0; }
      reveiller();
    },
    fermer() { cible = 0; enRoute = true; saisi = false; sale = true; reveiller(); },
    survol(on: boolean) { survolCible = on ? 1 : 0; reveiller(); },
    saisir() { saisi = true; vitesse = 0; reveiller(); },
    tourner(dx: number) { if (!saisi) return; rot += dx * 0.009; vitesse = dx * 0.5; reveiller(); },
    lacher() { saisi = false; calme = 0; if (o.reduit) vitesse = 0; reveiller(); },
    recaler() { sale = true; reveiller(); },
    figer(progression: number, instant?: number) {
      fige = true;
      P = cible = clamp01(progression);
      if (instant !== undefined) temps = instant;
      vie = 1;
      sale = true;
      besoin = 3;
      if (!raf) raf = requestAnimationFrame(image);
    },
    get progression() { return P; },
    dispose() {
      mort = true;
      if (raf) cancelAnimationFrame(raf);
      fins.forEach((f) => f());
      tailles.disconnect();
      vue.disconnect();
      flacon.dispose();
      fond.dispose();
      ambiance.dispose();
      photo.dispose();
      dorure.dispose();
      masque.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
