/**
 * Cotes du flacon Dubai Elixir, relevées sur la photo produit (src/assets/photos/flacon.png, 1086 × 1448).
 *
 * Tout est exprimé en pixels de la photo : [rayon, ligne]. Le corps du flacon y fait 479 px de diamètre.
 * En 3D : 1 unité = le diamètre du corps ; l'origine est au centre de la base ; l'axe Y monte.
 */
import * as THREE from 'three';

export const PX = 1 / 479;
/** Ligne de la photo où le flacon touche le sol. */
export const BASE = 1435;
/** Colonne de la photo où passe l'axe du flacon. */
export const AXE = 542.25;
export const PHOTO = { largeur: 1086, hauteur: 1448 };

export type Cote = [rayon: number, ligne: number];

/** Hauteur 3D d'une ligne de la photo. */
export const h = (ligne: number) => (BASE - ligne) * PX;

/**
 * Solide de révolution. Les cotes vont de bas en haut pour une paroi vue de l'extérieur
 * (de haut en bas pour une paroi vue de l'intérieur). decalageY recale la pièce sur un autre repère.
 */
export function tour(cotes: Cote[], segments: number, decalageY = 0) {
  const g = new THREE.LatheGeometry(cotes.map(([r, y]) => new THREE.Vector2(r * PX, h(y))), segments);
  if (decalageY) g.translate(0, -decalageY, 0);
  return g;
}

export const LIGNES = {
  /** Sommet de la poire. */
  haut: 13,
  /** Lèvre du goulot en verre. */
  levre: 338,
  /** Centre de la bague dorée : le bouchon bascule autour de ce point. */
  pivot: 375,
  /** Arête basse du bouchon. */
  coupe: 483,
  /** Pointe de la pipette, flacon fermé. */
  pointe: 1318,
};

// Corps noir : talon arrondi, paroi droite, épaule, gorge puis bague du col.
export const CORPS: Cote[] = [
  [0, 1435], [41, 1435], [104.5, 1432], [137.5, 1429], [157.5, 1426], [173.5, 1423], [185, 1420], [193.5, 1417], [201.5, 1414],
  [207, 1411], [212.5, 1408], [216.5, 1405], [219.5, 1402], [222.5, 1399], [225.5, 1396], [228, 1393], [230, 1390], [232, 1387],
  [233, 1384], [234.5, 1381], [235.5, 1378], [236.5, 1375], [237, 1372], [238, 1369], [238.5, 1366], [239, 1363], [239.5, 1357],
  [239.5, 698], [239.5, 692], [239, 680], [238.5, 668], [237.5, 662], [236.5, 656], [235.5, 650], [234, 644], [232, 638], [230, 632],
  [227, 626], [224, 620], [221, 614], [217.5, 608], [213, 602], [208.5, 596], [202.5, 590], [196.5, 584], [189, 578], [181, 572],
  [171.5, 566], [164.5, 562], [157, 558], [150, 554], [144, 550], [140, 546], [136.5, 542], [134, 538], [132, 534], [130.5, 530],
  [129.5, 526], [129, 520], [129, 512], [130, 510], [131.5, 508], [135, 506], [137, 504], [138.5, 502], [139, 498], [139, 488],
  [137.5, 486], [135, 484.5], [118, 484],
];

// Bague dorée du bouchon (extérieur), de l'arête basse au raccord avec la poire.
export const BAGUE: Cote[] = [
  [143, 483], [148, 482.5], [151.5, 480.5], [153.5, 476.5], [153.5, 292], [153, 287], [151, 282], [148.5, 277.5], [144, 273.5],
  [138, 270.5], [130, 268.5], [120, 267.5], [90, 268],
];

// Poire en caoutchouc noir brillant.
export const POIRE: Cote[] = [
  [92, 272], [92, 266], [91, 264], [90, 262], [89, 258], [88, 256], [87, 254], [86, 252], [85, 248], [84, 244], [83, 240], [82, 236],
  [81, 232], [80.5, 228], [80, 224], [79.5, 220], [79.5, 88], [79, 85], [78.5, 79], [77.5, 76], [76.5, 73], [76, 70], [75.5, 67],
  [74.5, 64], [73, 61], [71.5, 58], [70.5, 55], [68.5, 52], [67, 49], [64.5, 46], [62.5, 43], [60.5, 40], [57.5, 37], [54.5, 34],
  [51.5, 31], [47.5, 28], [43.5, 25], [38.5, 22], [32.5, 19], [24, 16], [10.5, 13.4], [0, 13],
];

/* Pièces qu'on ne voit que flacon ouvert : elles ne sont pas sur la photo, leurs cotes viennent du vrai flacon ouvert. */

// Goulot en verre transparent : paroi extérieure, lèvre arrondie, paroi intérieure.
export const GOULOT: Cote[] = [
  [118, 485], [118, 352], [120, 347], [121, 342], [119.5, 339], [116, 338], [106, 338], [103, 340], [102, 345], [102, 485],
];

// Intérieur noir du bouchon : plafond, paroi intérieure, dessous de l'arête.
export const DOUBLURE: Cote[] = [[25, 312], [132, 312], [132, 483], [143, 483]];

// Pipette en verre (de la pointe vers le haut) et colonne d'huile à l'intérieur.
export const PIPETTE: Cote[] = [
  [0, 1321], [7, 1320], [11.5, 1316], [13.5, 1309], [13, 1300], [11.5, 1291], [12.5, 1281], [16.5, 1268], [21.5, 1251], [24, 1236], [24, 306],
];
export const HUILE: Cote[] = [
  [0, 1317.5], [6, 1316.5], [9.5, 1313], [11, 1307], [10.5, 1299], [9.5, 1291], [10.5, 1282], [14, 1269], [18.5, 1252], [20.5, 1237],
  [20.5, 968], [19, 961], [14, 957], [0, 955.5],
];
