/**
 * Ce qu'on ne voit que flacon ouvert : le goulot en verre fileté, l'intérieur du bouchon,
 * la pipette pleine d'huile et la goutte qui tombe. Ces pièces ne sont pas sur la photo produit :
 * elles sont rendues en matières physiques (verre, huile), éclairées par le studio.
 */
import * as THREE from 'three';
import { PX, h, tour, LIGNES, GOULOT, DOUBLURE, PIPETTE, HUILE, NIVEAU_HUILE, type Cote } from './cotes';
import { createMatiereHuile } from './huile';

export interface Interieur {
  /** Goulot en verre fileté. À ajouter au flacon (repère : centre de la base). */
  goulot: THREE.Object3D;
  /** Doublure, pipette et huile. À ajouter au bouchon (repère : pivot du bouchon, au centre de la bague). */
  compteGouttes: THREE.Object3D;
  /** Goutte d'huile. À ajouter au flacon (repère : centre de la base). */
  goutte: THREE.Object3D;
  /** À appeler à chaque image. ouverture : 0 = fermé, 1 = ouvert. pointe : bout de la pipette, repère du flacon. */
  update(temps: number, ouverture: number, pointe: THREE.Vector3): void;
  dispose(): void;
}

export interface InterieurOptions {
  /** « low » retire la réfraction du verre (téléphones modestes). */
  quality: 'high' | 'low';
}

const smooth = (v: number) => v * v * (3 - 2 * v);
const TAU = Math.PI * 2;

/** Pas de vis du goulot, en pixels de la photo : deux tours d'un bourrelet épais, comme sur le vrai flacon. */
const FILET = { relief: 10, demi: 14, pas: 44, tours: 2, depart: 461 };

/**
 * Goulot en verre fileté. Le filet n'est pas une pièce rapportée : c'est la paroi elle-même qui gonfle
 * le long d'une hélice, comme sur un flacon moulé. Il naît et meurt au dos du flacon, fondu dans le verre.
 */
function goulotFilete(segments: number): THREE.BufferGeometry {
  const [rayon, bas] = GOULOT[0];
  const haut = GOULOT[1][1];
  // Paroi extérieure recoupée finement en hauteur : de quoi sculpter le filet.
  const paroi: Cote[] = [];
  for (let ligne = bas; ligne > haut; ligne -= 2) paroi.push([rayon, ligne]);
  const profil = [...paroi, ...GOULOT.slice(1)];
  const g = tour(profil, segments);
  const pos = g.attributes.position, nor = g.attributes.normal;

  /** Relief du filet en un point de la paroi (angle autour de l'axe, ligne de la photo), en pixels. */
  const relief = (angle: number, ligne: number) => {
    const t = (((0.5 - angle / TAU) % 1) + 1) % 1; // fraction de tour : 0 au dos du flacon
    let d = 0;
    for (let n = 0; n < FILET.tours; n++) {
      const u = Math.abs(ligne - (FILET.depart - (t + n) * FILET.pas)) / FILET.demi;
      if (u >= 1) continue;
      const k = (t + n) / FILET.tours; // position le long du filet, de 0 à 1
      const fondu = smooth(Math.min(1, k / 0.08, (1 - k) / 0.08));
      d = Math.max(d, FILET.relief * fondu * 0.5 * (1 + Math.cos(Math.PI * u)));
    }
    return d;
  };

  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * TAU, sin = Math.sin(a), cos = Math.cos(a);
    for (let j = 0; j <= paroi.length; j++) {
      const ligne = profil[j][1];
      const r = rayon + relief(a, ligne);
      // Pentes du relief, autour de l'axe et en hauteur : elles orientent la surface, donc ses reflets.
      const da = (relief(a + 0.004, ligne) - relief(a - 0.004, ligne)) / 0.008 / r;
      const dl = relief(a, ligne + 0.5) - relief(a, ligne - 0.5);
      const k = i * profil.length + j;
      pos.setXYZ(k, r * PX * sin, pos.getY(k), r * PX * cos);
      const l = Math.hypot(1, da, dl);
      nor.setXYZ(k, (sin - da * cos) / l, dl / l, (cos + da * sin) / l);
    }
  }
  return g;
}

/**
 * Verre « léger », pour les appareils modestes : pas de réfraction. Il est peint comme un photographe éclaire
 * le verre sur fond noir : une brume chaude qui épaissit vers les bords, un liseré clair contre la silhouette,
 * et les boîtes à lumière qui s'y reflètent en bandes.
 */
const VERRE_LEGER = /* glsl */ `
  uniform float uReflets;
  varying vec3 vN;
  varying vec3 vV;
  varying float vDedans;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vV);
    float face = clamp(dot(N, V), 0.0, 1.0);
    float bord = 1.0 - face;
    vec3 blanc = vec3(1.0, 0.96, 0.88);
    // Matière : le verre est plus dense là où le regard le traverse en biais.
    vec3 c = vec3(0.36, 0.28, 0.15) * (0.03 + 0.2 * bord * bord);
    // Contre-jours : un liseré clair, tout contre la silhouette.
    c += blanc * smoothstep(0.7, 0.95, bord) * 0.5;
    // Boîtes à lumière : une bande large et douce à gauche, un trait fin à droite, le plafond sur les reliefs.
    float gauche = dot(N, normalize(vec3(-0.5, 0.08, 0.86)));
    float droite = dot(N, normalize(vec3(0.62, 0.06, 0.78)));
    float plafond = dot(N, normalize(vec3(-0.1, 0.72, 0.68)));
    c += blanc * (smoothstep(0.95, 0.995, gauche) * 0.2 + smoothstep(0.99, 0.999, droite) * 0.5 + smoothstep(0.9, 0.99, plafond) * 0.32);
    // Rappel doré de la bague du bouchon, en bas à droite.
    c += vec3(0.85, 0.58, 0.16) * smoothstep(0.93, 0.995, dot(N, normalize(vec3(0.3, -0.25, 0.92)))) * 0.09;
    // La paroi du fond, vue à travers celle de devant : ses reflets sont bien plus sourds.
    float force = uReflets * mix(1.0, 0.3, vDedans);
    gl_FragColor = vec4(c * force, (0.1 + 0.3 * bord) * mix(1.0, 0.4, vDedans));
    #include <colorspace_fragment>
  }
`;
const VERRE_LEGER_SOMMETS = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vDedans; // 1 sur une paroi tournée vers l'axe de la pièce (l'intérieur du goulot)
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalMatrix * normal;
    vV = -mv.xyz;
    vDedans = step(dot(normal.xz, position.xz), -0.0001);
    gl_Position = projectionMatrix * mv;
  }
`;

export function createInterieur({ quality }: InterieurOptions): Interieur {
  const fin = quality === 'high';
  const jetables: { dispose(): void }[] = [];
  const garde = <T extends { dispose(): void }>(x: T) => (jetables.push(x), x);

  // Verre : sur fond noir, ce sont ses reflets qui le dessinent (éclairage « fond noir » du studio).
  // Version fine : il réfracte en plus ce qui est derrière lui, avec la teinte chaude d'un verre épais.
  // Version légère : reflets peints, posés sur l'image, et un léger voile qui assombrit ce qui est derrière.
  const verre = (epaisseur: number, deuxFaces: boolean, reflets: number) =>
    garde(
      fin
        ? new THREE.MeshPhysicalMaterial({
            color: 0xffffff, roughness: 0.03, metalness: 0, transmission: 1, thickness: epaisseur, ior: 1.5,
            attenuationColor: new THREE.Color(0xf2d9a4), attenuationDistance: 0.4, envMapIntensity: reflets,
            side: deuxFaces ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false,
          })
        : new THREE.ShaderMaterial({
            uniforms: { uReflets: { value: Math.min(1.15, reflets * 0.5) } },
            vertexShader: VERRE_LEGER_SOMMETS, fragmentShader: VERRE_LEGER,
            transparent: true, depthWrite: false, toneMapped: false,
            blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
          }),
    );
  const hPivot = h(LIGNES.pivot);
  const matGoulot = verre(0.14, true, 1.9);
  // Le tube de la pipette : une seule paroi, sinon ses reflets se superposent et voilent l'huile.
  const matPipette = verre(0.02, false, 2.4);
  const matHuile = garde(createMatiereHuile(1, h(NIVEAU_HUILE) - hPivot));
  const matGoutte = garde(createMatiereHuile(1));
  const matDoublure = garde(new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.42, metalness: 0, side: THREE.DoubleSide }));

  /* Goulot et son pas de vis, d'une seule pièce */
  const goulot = new THREE.Group();
  goulot.add(new THREE.Mesh(garde(goulotFilete(fin ? 128 : 72)), matGoulot));

  /* Compte-gouttes : dans le repère du bouchon */
  const compteGouttes = new THREE.Group();
  const pipette = new THREE.Mesh(garde(tour(PIPETTE, 48, hPivot)), matPipette);
  pipette.renderOrder = 1;
  compteGouttes.add(
    new THREE.Mesh(garde(tour(DOUBLURE, 64, hPivot)), matDoublure),
    new THREE.Mesh(garde(tour(HUILE, 32, hPivot)), matHuile),
    pipette,
  );

  /* Goutte */
  const goutte = new THREE.Mesh(garde(new THREE.SphereGeometry(0.042, 28, 20)), matGoutte);
  goutte.visible = false;

  function update(temps: number, ouverture: number, pointe: THREE.Vector3) {
    // Fermé, rien de tout cela n'est visible : on le cache pour épargner au moteur la passe de réfraction.
    const visible = ouverture > 0.004;
    goulot.visible = compteGouttes.visible = visible;
    if (ouverture < 0.985) { goutte.visible = false; return; }
    // Une goutte gonfle au bout de la pipette, se détache, tombe. Cycle de 3,2 s.
    const c = (temps % 3.2) / 3.2;
    goutte.visible = c < 0.7;
    if (c < 0.46) {
      const g = smooth(c / 0.46);
      goutte.scale.set(g, g * 1.2, g);
      goutte.position.set(pointe.x, pointe.y - 0.012 - g * 0.03, pointe.z);
    } else {
      const chute = (c - 0.46) / 0.24;
      goutte.scale.set(0.9, 1.5, 0.9);
      goutte.position.set(pointe.x, pointe.y - 0.042 - chute * chute * 1.5, pointe.z);
    }
  }
  update(0, 0, new THREE.Vector3());

  return { goulot, compteGouttes, goutte, update, dispose: () => jetables.forEach((x) => x.dispose()) };
}
