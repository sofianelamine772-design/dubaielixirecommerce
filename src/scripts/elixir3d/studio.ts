/**
 * Éclairage de studio photo, fabriqué sans aucun fichier : une pièce noire et des « boîtes à lumière ».
 * C'est ce que le verre reflète. Sur fond noir, on éclaire le verre comme un photographe :
 * deux bandes de lumière placées derrière le sujet, juste hors champ, qui dessinent ses bords.
 */
import * as THREE from 'three';

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene();
  const piece = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 16),
    new THREE.MeshBasicMaterial({ color: 0x0b0a09, side: THREE.BackSide }),
  );
  scene.add(piece);

  const geo = new THREE.PlaneGeometry(1, 1);
  const boite = (l: number, ht: number, couleur: number, force: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force), side: THREE.DoubleSide }));
    m.scale.set(l, ht, 1);
    m.position.set(x, y, z);
    m.lookAt(0, 1.4, 0);
    scene.add(m);
  };
  boite(4.2, 11, 0xfff0dc, 3, -8, 3, 6); // grande boîte à lumière, à gauche de l'objectif
  boite(1.2, 11, 0xffffff, 5, 6.5, 3, 5.5); // bande étroite à droite : le trait de lumière sur le verre
  boite(1.8, 13, 0xffffff, 9, -6.2, 3, -9); // contre-jour gauche : il dessine le bord du verre
  boite(1.8, 13, 0xfff0d8, 9, 6.2, 3, -9); // contre-jour droit
  boite(9, 4, 0xfff6ea, 2, 0, 11, 2); // plafond
  boite(14, 1.4, 0xffb054, 0.9, 0, -4, 7); // rebond doré venu du bas
  boite(2.4, 5, 0xd9a03c, 1.3, 7.5, 2.4, 2.5); // la bague dorée du bouchon, posé à droite : elle se reflète dans le verre
  boite(2, 4, 0xc8922f, 0.7, -5, 1.2, 8.5); // un rappel doré plus sourd, à gauche

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.012).texture;
  pmrem.dispose();
  geo.dispose();
  piece.geometry.dispose();
  scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; m?.dispose(); });
  return texture;
}
