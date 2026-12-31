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

/* Pièces qu'on ne voit que flacon ouvert : elles ne sont pas sur la photo, leurs proportions viennent de la photo du flacon ouvert. */

// Goulot en verre épais : paroi extérieure, lèvre roulée, paroi intérieure.
export const GOULOT: Cote[] = [
  [118, 485], [118, 366], [119.5, 360], [121.5, 354], [122.5, 348], [121.5, 343], [118.5, 339.5], [114, 338], [100, 338],
  [96, 339.5], [93.5, 343], [92.5, 348], [92.5, 485],
];

// Intérieur noir du bouchon : plafond, paroi marquée par le pas de vis, dessous de l'arête.
export const DOUBLURE: Cote[] = [
  [30, 316], [118, 316], [118, 330], [135, 334], [135, 368], [129, 376], [135, 384], [135, 412], [129, 420], [135, 428], [135, 456],
  [129, 464], [135, 472], [135, 483], [143, 483],
];

/** Ligne où l'huile s'arrête dans la pipette (là où elle touche le verre). */
export const NIVEAU_HUILE = 962;

// Pipette en verre, de la pointe vers le haut : une boule, un étranglement, puis le tube.
export const PIPETTE: Cote[] = [
  [0, 1321], [6, 1320.3], [10.5, 1318], [14, 1314], [16.3, 1309], [17, 1304], [16.3, 1299], [14.5, 1294.5], [12.3, 1290.5],
  [11.2, 1286], [11, 1281], [11.8, 1276], [14, 1269], [17.5, 1260], [21.5, 1250], [25, 1241], [27.5, 1233], [28.7, 1226], [29, 1218],
  [29, 306],
];
// Colonne d'huile à l'intérieur ; sa surface est creuse (elle remonte le long du verre).
export const HUILE: Cote[] = [
  [0, 1318], [5, 1317.3], [9, 1315.3], [12, 1311.5], [13.8, 1307.5], [14.2, 1304], [13.6, 1299.5], [12, 1295.5], [10, 1291.5],
  [8.8, 1286.5], [8.6, 1281], [9.4, 1276.5], [11.5, 1269.5], [14.8, 1260.5], [18.6, 1250.5], [22, 1241.5], [24.3, 1233.5],
  [25.3, 1226], [25.5, 1218], [25.5, NIVEAU_HUILE], [24, NIVEAU_HUILE + 4.5], [20.5, NIVEAU_HUILE + 8], [14, NIVEAU_HUILE + 10.5],
  [0, NIVEAU_HUILE + 11.5],
];
