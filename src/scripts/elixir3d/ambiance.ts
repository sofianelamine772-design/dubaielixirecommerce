/**
 * Ce qui flotte autour du flacon : une poussière d'or, et des gouttes d'huile dorée
 * qui jaillissent du goulot quand le flacon s'ouvre puis restent en suspension.
 */
import * as THREE from 'three';
import { createMatiereHuile } from './huile';

export interface Ambiance {
  root: THREE.Group;
  /**
   * presence : 0 → 1, force de la poussière d'or. gouttes : 0 → 1, sortie des gouttes d'huile.
   * etroit : écran en hauteur, tout se resserre. projection : pixels d'écran pour une unité placée à une unité de l'objectif.
   */
  update(v: { temps: number; presence: number; gouttes: number; etroit: boolean; projection: number; mise: number }): void;
  dispose(): void;
}

const VERTEX_POUSSIERE = /* glsl */ `
  attribute vec4 aGraine; // phase, vitesse, taille, teinte
  uniform float uTemps;
  uniform float uProjection;
  uniform float uMise;      // distance de mise au point
  uniform float uPresence;
  varying float vForce;
  varying float vFlou;
  varying float vTeinte;
  void main() {
    vec3 p = position;
    float t = uTemps * aGraine.y;
    // Dérive lente, chaque grain sur sa propre boucle.
    p.x += sin(t * 0.31 + aGraine.x * 6.283) * 0.22;
    p.y += sin(t * 0.23 + aGraine.x * 12.57) * 0.16 + t * 0.02;
    p.z += cos(t * 0.27 + aGraine.x * 3.142) * 0.2;
    p.y = mod(p.y + 1.6, 6.4) - 1.6; // les grains qui sortent par le haut reviennent par le bas
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = -mv.z;
    // Flou de profondeur : loin du plan net, le grain devient un grand disque pâle.
    float flou = clamp(abs(dist - uMise) / 3.2, 0.0, 1.0);
    float taille = aGraine.z * (1.0 + flou * 3.2);
    gl_PointSize = max(taille * uProjection / dist, 1.0);
    float scintille = 0.55 + 0.45 * sin(uTemps * (0.6 + aGraine.y) + aGraine.x * 40.0);
    vForce = uPresence * scintille / (1.0 + flou * flou * 7.0);
    vFlou = flou;
    vTeinte = aGraine.w;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT_POUSSIERE = /* glsl */ `
  uniform vec3 uOr;
  uniform vec3 uOrClair;
  varying float vForce;
  varying float vFlou;
  varying float vTeinte;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    // Net : un point à cœur brillant. Flou : un disque presque plat.
    float disque = 1.0 - smoothstep(mix(0.0, 0.72, vFlou), 1.0, r);
    gl_FragColor = vec4(mix(uOr, uOrClair, vTeinte), disque * vForce);
    #include <colorspace_fragment>
  }
`;

// Places des gouttes en suspension, flacon ouvert : x, y, z, rayon. Composées autour du flacon et de son bouchon.
const GOUTTES: [number, number, number, number][] = [
  [-0.92, 2.62, -0.4, 0.085],
  [-0.84, 0.5, 0.7, 0.06],
  [0.6, 3.0, -1.0, 0.07],
  [2.45, 2.78, -0.8, 0.1],
  [2.72, 1.05, 0.4, 0.075],
  [1.2, 0.36, 0.9, 0.055],
  [3.3, 1.9, -1.8, 0.13],
  [2.05, 3.3, 0.3, 0.04],
  [-0.75, 1.75, 1.1, 0.035],
  [0.95, 1.5, 1.4, 0.03],
  [3.05, 0.2, -0.9, 0.06],
  [1.78, 0.12, -0.5, 0.045],
];

export function createAmbiance(o: { quality: 'high' | 'low'; levre: number }): Ambiance {
  const fin = o.quality === 'high';
  const root = new THREE.Group();
  const jetables: { dispose(): void }[] = [];
  const garde = <T extends { dispose(): void }>(x: T) => (jetables.push(x), x);

  /* ---------- Poussière d'or ---------- */
  const N = fin ? 220 : 120;
  const positions = new Float32Array(N * 3);
  const graines = new Float32Array(N * 4);
  // Tirage reproductible : la même poussière à chaque visite.
  let s = 20261230;
  const alea = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < N; i++) {
    positions[i * 3] = (alea() - 0.5) * 15;
    positions[i * 3 + 1] = -1.6 + alea() * 6.4;
    positions[i * 3 + 2] = -5 + alea() * 8.5;
    graines[i * 4] = alea();
    graines[i * 4 + 1] = 0.5 + alea();
    graines[i * 4 + 2] = 0.012 + alea() * alea() * 0.03;
    graines[i * 4 + 3] = alea();
  }
  const geoPoussiere = garde(new THREE.BufferGeometry());
  geoPoussiere.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geoPoussiere.setAttribute('aGraine', new THREE.BufferAttribute(graines, 4));
  const matPoussiere = garde(
    new THREE.ShaderMaterial({
      uniforms: {
        uTemps: { value: 0 },
        uProjection: { value: 1000 },
        uMise: { value: 8 },
        uPresence: { value: 0 },
        uOr: { value: new THREE.Color('#d4a537') },
        uOrClair: { value: new THREE.Color('#f6e3a1') },
      },
      vertexShader: VERTEX_POUSSIERE,
      fragmentShader: FRAGMENT_POUSSIERE,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  const poussiere = new THREE.Points(geoPoussiere, matPoussiere);
  poussiere.frustumCulled = false;
  poussiere.renderOrder = 3;
  root.add(poussiere);

  /* ---------- Gouttes d'huile ---------- */
  const nb = fin ? GOUTTES.length : 9;
  const gouttes = new THREE.InstancedMesh(garde(new THREE.SphereGeometry(1, fin ? 40 : 24, fin ? 28 : 16)), garde(createMatiereHuile(1)), nb);
  gouttes.frustumCulled = false;
  gouttes.visible = false;
  root.add(gouttes);

  const m = new THREE.Matrix4(), pos = new THREE.Vector3(), ech = new THREE.Vector3(), q = new THREE.Quaternion();
  const depart = new THREE.Vector3(0, o.levre + 0.05, 0);

  function update(v: { temps: number; presence: number; gouttes: number; etroit: boolean; projection: number; mise: number }) {
    const u = matPoussiere.uniforms;
    u.uTemps.value = v.temps;
    u.uProjection.value = v.projection;
    u.uMise.value = v.mise;
    u.uPresence.value = v.presence;
    poussiere.visible = v.presence > 0.002;

    gouttes.visible = v.gouttes > 0.001;
    if (!gouttes.visible) return;
    const serre = v.etroit ? 0.5 : 1;
    for (let i = 0; i < nb; i++) {
      const [x, y, z, r] = GOUTTES[i];
      // Chaque goutte part du goulot à son tour, puis ralentit jusqu'à sa place.
      const retard = (i / nb) * 0.45;
      const k = Math.min(1, Math.max(0, (v.gouttes - retard) / (1 - 0.45)));
      const sortie = 1 - Math.pow(1 - k, 3);
      const t = v.temps * (0.35 + (i % 5) * 0.06) + i * 1.7;
      pos.set(x * serre + Math.sin(t) * 0.07, y + Math.sin(t * 0.8 + 1) * 0.09, z + Math.cos(t * 0.9) * 0.06);
      // Trajectoire en cloche : la goutte jaillit vers le haut avant de rejoindre sa place.
      pos.lerpVectors(depart, pos, sortie);
      pos.y += Math.sin(Math.PI * sortie) * 0.55 * (1 - sortie * 0.5);
      // Une goutte en l'air n'est jamais une bille parfaite : elle ondule.
      const onde = Math.sin(v.temps * 2.1 + i * 2.3) * 0.055;
      const taille = r * (v.etroit ? 0.8 : 1) * Math.min(1, k * 2.5);
      ech.set(taille * (1 - onde), taille * (1 + onde), taille * (1 - onde));
      m.compose(pos, q, ech);
      gouttes.setMatrixAt(i, m);
    }
    gouttes.instanceMatrix.needsUpdate = true;
  }

  return { root, update, dispose: () => { jetables.forEach((x) => x.dispose()); gouttes.dispose(); } };
}
