/**
 * Le flacon Dubai Elixir en 3D.
 *
 * La forme est reconstruite à partir des cotes de la photo produit (voir cotes.ts).
 * L'aspect, lui, EST la photo : le corps, la bague dorée et la poire sont habillés par la vraie
 * photo du flacon, projetée depuis l'axe du regard. Un flacon étant un solide de révolution,
 * ses reflets ne bougent pas quand il tourne sur lui-même : seules les inscriptions tournent.
 * Elles sont donc peintes à part, sur le verre. Résultat : de face, le rendu est la photo, au pixel près,
 * et il reste juste sous tous les angles.
 *
 * Repère : origine au centre de la base, axe Y vers le haut, inscriptions face à +Z.
 * 1 unité = le diamètre du corps (flacon fermé ≈ 2,97 unités de haut).
 */
import * as THREE from 'three';
import { PX, BASE, AXE, PHOTO, h, tour, LIGNES, CORPS, BAGUE, POIRE } from './cotes';
import { createInterieur, type Interieur, type InterieurOptions } from './interieur';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const smooth = (v: number) => v * v * (3 - 2 * v);
const doux = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
/** Départ et arrivée sans à-coup, vitesse régulière au milieu : le geste d'une main qui tire la pipette. */
const tire = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);

/** Où le bouchon vient flotter une fois sorti : à droite du flacon (écran large) ou en travers, devant lui (écran étroit). */
export type Pose = 'large' | 'etroit';

interface PoseBouchon {
  /** Position finale du centre de la bague. */
  x: number; y: number; z: number;
  /** Inclinaison finale : dans le plan de l'écran, puis vers l'objectif. */
  roulis: number; tangage: number;
  /** Point de passage : le bouchon contourne le flacon au lieu de le traverser. */
  cx: number; cy: number; cz: number;
}
const POSES: Record<Pose, PoseBouchon> = {
  large: { x: 1.38, y: 2.06, z: 0.3, roulis: -0.42, tangage: -0.12, cx: 2.2, cy: 4.3, cz: 0.2 },
  etroit: { x: -0.48, y: 2.02, z: 0.78, roulis: 0.455, tangage: -0.05, cx: -1.3, cy: 4.0, cz: 1.0 },
};

/** Cadre qui contient le flacon ouvert et son bouchon posé, dans le repère du flacon. */
export interface Cadre { x0: number; x1: number; y0: number; y1: number }
export const CADRES: Record<Pose, Cadre> = {
  large: { x0: -0.62, x1: 1.98, y0: -0.08, y1: 2.92 },
  etroit: { x0: -1.0, x1: 0.62, y0: -0.06, y1: 2.84 },
};

export interface Flacon {
  /** Tout le flacon. Origine au centre de la base. */
  root: THREE.Group;
  /** Corps, inscriptions et goulot : c'est lui qu'on fait tourner sur son axe. */
  corps: THREE.Group;
  /** Bouchon complet (poire, bague dorée, pipette) : c'est lui qui se dévisse. */
  cap: THREE.Group;
  setPose(pose: Pose): void;
  /** 0 = fermé ; 1 = bouchon dévissé, pipette sortie, posé en l'air à côté du flacon. */
  setOpen(t: number): void;
  /** À appeler à chaque image : place le bouchon, le fait flotter, anime la goutte. */
  update(temps: number): void;
  /** Pointe de la pipette, dans le repère du flacon. */
  pointe: THREE.Vector3;
  /** Hauteur du point le plus haut du bouchon à cet instant (repère du flacon) : le cadrage s'en sert pour le garder à l'image. */
  readonly sommet: number;
  dims: {
    /** Hauteur du flacon fermé. */
    height: number;
    radius: number;
    /** Hauteur de la lèvre du goulot. */
    levre: number;
    /** Hauteur maximale atteinte par le sommet du bouchon, quand la pipette est entièrement sortie. */
    sortie: number;
  };
  dispose(): void;
}

export interface FlaconOptions {
  /** Photo du flacon, inscriptions effacées (flacon-habillage) : elle habille le corps, la bague et la poire. */
  photo: THREE.Texture;
  /** Inscriptions dorées, déroulées sur ±62° autour de l'axe : leur couleur (etiquette-couleur)… */
  dorure: THREE.Texture;
  /** … et leur forme, blanc = doré (etiquette-masque). */
  masque: THREE.Texture;
  /** « low » retire la réfraction du verre (téléphones modestes). */
  quality?: 'high' | 'low';
  /** Pour remplacer les pièces intérieures (verre, huile, goutte). */
  interieur?: (o: InterieurOptions) => Interieur;
}

/* ---------- Matière « photo » ---------- */

// Zone des inscriptions sur la photo (lignes) et demi-angle couvert autour de l'axe.
const ETIQUETTE = { haut: 650, bas: 1345, demiAngle: (62 * Math.PI) / 180 };

const VERTEX = /* glsl */ `
  varying vec3 vP; // fragment, repère caméra
  varying vec3 vA; // axe de la pièce, repère caméra (sa longueur = l'échelle)
  varying vec3 vO; // origine de la pièce, repère caméra
  varying vec3 vObj; // fragment, repère de la pièce
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vP = mv.xyz;
    vA = (modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    vO = (modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vObj = position;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uPhoto;
  uniform float uDecalage; // hauteur de l'origine de la pièce au-dessus de la base du flacon
  uniform vec2 uReflet;    // x : position du reflet qui balaie la bague (en rayons), y : sa force
  #ifdef ETIQUETTE
    uniform sampler2D uDorure;
    uniform sampler2D uMasque;
  #endif
  varying vec3 vP;
  varying vec3 vA;
  varying vec3 vO;
  varying vec3 vObj;
  const float PX = ${PX.toFixed(10)};
  void main() {
    float echelle = length(vA);
    vec3 axe = vA / echelle;
    vec3 d = vP - vO;
    float haut = dot(d, axe);                     // position le long de l'axe
    vec3 regard = normalize(-(vO + axe * haut));  // de l'axe vers l'objectif
    vec3 droite = normalize(cross(axe, regard));  // perpendiculaire à l'axe et au regard
    float ecart = dot(d, droite);                 // écart à l'axe, vu de l'objectif
    // Retour aux pixels de la photo.
    float ligne = ${BASE.toFixed(1)} - (haut / echelle + uDecalage) / PX;
    vec2 uv = vec2((${AXE.toFixed(2)} + ecart / (echelle * PX)) / ${PHOTO.largeur.toFixed(1)}, 1.0 - ligne / ${PHOTO.hauteur.toFixed(1)});
    vec3 c = texture2D(uPhoto, uv).rgb;

    #ifdef ETIQUETTE
      // Les inscriptions dorées sont fixées au verre : elles tournent avec le flacon.
      float angle = atan(vObj.x, vObj.z);
      vec2 e = vec2(
        (angle + ${ETIQUETTE.demiAngle.toFixed(6)}) / ${(2 * ETIQUETTE.demiAngle).toFixed(6)},
        (vObj.y - ${h(ETIQUETTE.bas).toFixed(6)}) / ${(h(ETIQUETTE.haut) - h(ETIQUETTE.bas)).toFixed(6)}
      );
      vec2 ee = clamp(e, 0.0, 1.0);
      float dedans = step(0.0, e.x) * step(e.x, 1.0) * step(0.0, e.y) * step(e.y, 1.0);
      c = mix(c, texture2D(uDorure, ee).rgb, texture2D(uMasque, ee).g * dedans);
    #endif

    // Pendant le dévissage, un reflet passe sur la bague dorée : c'est lui qui « montre » la rotation.
    float bague = step(292.0, ligne) * step(ligne, 477.0);
    float r = (ecart / (echelle * 153.5 * PX) - uReflet.x) / 0.2;
    c += vec3(1.0, 0.9, 0.62) * exp(-r * r) * uReflet.y * bague;

    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createFlacon({ photo, dorure, masque, quality = 'high', interieur = createInterieur }: FlaconOptions): Flacon {
  const fin = quality === 'high';
  const segments = fin ? 128 : 72;
  const jetables: { dispose(): void }[] = [];
  const garde = <T extends { dispose(): void }>(x: T) => (jetables.push(x), x);

  for (const t of [photo, dorure, masque]) {
    t.colorSpace = t === masque ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.needsUpdate = true;
  }
  const matPhoto = (decalage: number, avecEtiquette: boolean) =>
    garde(
      new THREE.ShaderMaterial({
        uniforms: {
          uPhoto: { value: photo },
          uDorure: { value: dorure },
          uMasque: { value: masque },
          uDecalage: { value: decalage },
          uReflet: { value: new THREE.Vector2(0, 0) },
        },
        defines: avecEtiquette ? { ETIQUETTE: '' } : {},
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        toneMapped: false,
      }),
    );

  const hPivot = h(LIGNES.pivot);
  const hLevre = h(LIGNES.levre);
  const longueur = (LIGNES.pointe - LIGNES.pivot) * PX; // du pivot à la pointe de la pipette
  const pieces = interieur({ quality });

  /* ---------- Corps ---------- */
  const root = new THREE.Group();
  const corps = new THREE.Group();
  corps.add(new THREE.Mesh(garde(tour(CORPS, segments)), matPhoto(0, true)), pieces.goulot);
  root.add(corps, pieces.goutte);

  /* ---------- Bouchon ---------- */
  const cap = new THREE.Group();
  const vis = new THREE.Group(); // tourne sur lui-même pendant le dévissage
  const matBouchon = matPhoto(hPivot, false);
  vis.add(
    new THREE.Mesh(garde(tour(BAGUE, segments, hPivot)), matBouchon),
    new THREE.Mesh(garde(tour(POIRE, fin ? 96 : 48, hPivot)), matBouchon),
    pieces.compteGouttes,
  );
  cap.add(vis);
  root.add(cap);

  /* ---------- Ouverture ---------- */
  // Course verticale : la pointe de la pipette doit passer au-dessus de la lèvre du goulot.
  const montee = hLevre + 0.06 - (hPivot - longueur);
  const pointe = new THREE.Vector3();
  let ouverture = 0;
  let pose: Pose = 'large';

  function placer(temps: number) {
    const o = ouverture;
    const p = POSES[pose];
    const devisse = smooth(seg(o, 0, 0.2));
    const sort = tire(seg(o, 0.1, 0.56));
    const arc = doux(seg(o, 0.5, 1));

    // 1. Dévissage puis sortie, à la verticale du goulot.
    const yDroit = hPivot + devisse * 0.07 + sort * (montee - 0.07);
    // 2. Arc jusqu'à la pose finale (courbe de Bézier).
    const a = (1 - arc) * (1 - arc), b = 2 * arc * (1 - arc), c = arc * arc;
    cap.position.set(
      b * p.cx + c * p.x,
      a * yDroit + b * p.cy + c * p.y + Math.sin(temps * 0.9) * 0.022 * arc,
      b * p.cz + c * p.z,
    );
    cap.rotation.set(arc * p.tangage, 0, arc * p.roulis + Math.sin(temps * 0.7 + 1) * 0.018 * arc);
    vis.rotation.y = -devisse * Math.PI * 3;
    pointe.set(0, -longueur, 0).applyEuler(cap.rotation).add(cap.position);

    // Le reflet traverse deux fois la bague pendant le dévissage.
    const k = seg(o, 0, 0.2);
    matBouchon.uniforms.uReflet.value.set(-1.5 + ((k * 2) % 1) * 3, Math.sin(Math.PI * k) * 0.5);
  }
  placer(0);

  return {
    root,
    corps,
    cap,
    pointe,
    setPose: (p: Pose) => { pose = p; },
    setOpen: (t: number) => { ouverture = clamp01(t); },
    update: (temps: number) => {
      placer(temps);
      pieces.update(temps, ouverture, pointe);
    },
    // Bouchon droit, c'est le sommet de la poire ; penché, il est un peu plus bas : la marge joue en notre faveur.
    get sommet() { return cap.position.y + h(LIGNES.haut) - hPivot; },
    dims: { height: h(LIGNES.haut), radius: 0.5, levre: hLevre, sortie: h(LIGNES.haut) + montee },
    dispose: () => { jetables.forEach((x) => x.dispose()); pieces.dispose(); },
  };
}
