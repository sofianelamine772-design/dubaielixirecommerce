/**
 * Ce qu'on ne voit que flacon ouvert : le goulot en verre fileté, l'intérieur du bouchon,
 * la pipette pleine d'huile et la goutte qui tombe. Ces pièces ne sont pas sur la photo produit :
 * elles sont rendues en matières physiques (verre, huile), éclairées par le studio.
 */
import * as THREE from 'three';
import { PX, h, tour, LIGNES, GOULOT, DOUBLURE, PIPETTE, HUILE } from './cotes';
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

export function createInterieur({ quality }: InterieurOptions): Interieur {
  const fin = quality === 'high';
  const jetables: { dispose(): void }[] = [];
  const garde = <T extends { dispose(): void }>(x: T) => (jetables.push(x), x);

  // Verre : sur fond noir, ce sont ses reflets qui le dessinent (éclairage « fond noir » du studio).
  // Version fine : il réfracte en plus ce qui est derrière lui. Version légère : reflets seuls, ajoutés à l'image.
  const verre = (epaisseur: number, deuxFaces: boolean) =>
    garde(
      fin
        ? new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transmission: 1, thickness: epaisseur, ior: 1.5, envMapIntensity: deuxFaces ? 1 : 1.5, side: deuxFaces ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false })
        : new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, envMapIntensity: 0.55, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    );
  const matGoulot = verre(0.06, true);
  // Le tube de la pipette est fin : une seule paroi suffit, sinon ses reflets se superposent et voilent l'huile.
  const matPipette = verre(0.004, false);
  const matHuile = garde(createMatiereHuile(0.8, 0.5));
  const matGoutte = garde(createMatiereHuile(1));
  const matDoublure = garde(new THREE.MeshStandardMaterial({ color: 0x070707, roughness: 0.6, metalness: 0, side: THREE.DoubleSide }));

  /* Goulot et pas de vis */
  const goulot = new THREE.Group();
  goulot.add(new THREE.Mesh(garde(tour(GOULOT, fin ? 128 : 64)), matGoulot));
  const spires = 2.3;
  const filet = new THREE.CatmullRomCurve3(
    Array.from({ length: 121 }, (_, i) => {
      const k = i / 120, a = k * spires * Math.PI * 2;
      // Aux deux bouts, le filet rentre dans la paroi : il naît et meurt dans le verre, sans moignon.
      const r = (119 - 10 * (1 - smooth(Math.min(1, k / 0.08))) - 10 * smooth(Math.max(0, (k - 0.92) / 0.08))) * PX;
      return new THREE.Vector3(Math.cos(a) * r, h(462 - k * 92), Math.sin(a) * r);
    }),
  );
  goulot.add(new THREE.Mesh(garde(new THREE.TubeGeometry(filet, fin ? 260 : 130, 7.5 * PX, 10, false)), matGoulot));

  /* Compte-gouttes : dans le repère du bouchon */
  const hPivot = h(LIGNES.pivot);
  const compteGouttes = new THREE.Group();
  const pipette = new THREE.Mesh(garde(tour(PIPETTE, 48, hPivot)), matPipette);
  pipette.renderOrder = 1;
  compteGouttes.add(
    new THREE.Mesh(garde(tour(DOUBLURE, 64, hPivot)), matDoublure),
    new THREE.Mesh(garde(tour(HUILE, 32, hPivot)), matHuile),
    pipette,
  );

  /* Goutte */
  const goutte = new THREE.Mesh(garde(new THREE.SphereGeometry(0.036, 28, 20)), matGoutte);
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
