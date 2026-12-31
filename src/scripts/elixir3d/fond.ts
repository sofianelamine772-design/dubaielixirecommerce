/**
 * Le fond de la vue ouverte : le noir du site, un halo doré serré derrière le flacon
 * et le nom du produit qui défile en lettres géantes, dans la police des titres, tracées d'un filet d'or.
 *
 * Tout est dessiné dans la scène 3D (un seul rectangle plein écran) : le verre de la pipette
 * et du goulot a ainsi quelque chose à réfracter, et le flacon passe réellement devant les lettres.
 */
import * as THREE from 'three';

export interface Fond {
  mesh: THREE.Mesh;
  /** À appeler à chaque image. Longueurs en pixels CSS, origine en haut à gauche de la toile. */
  set(v: {
    largeur: number; hauteur: number;
    /** Centre du flacon. */
    cx: number; cy: number;
    /** Taille de référence du halo (≈ hauteur du flacon à l'écran). */
    rayon: number;
    /** Bande des lettres : centre et hauteur. */
    bandeY: number; bandeH: number;
    /** 0 → 1 : opacité du fond noir, du halo, des lettres. */
    fond: number; halo: number; lettres: number;
    /** Défilement, en hauteurs de bande. */
    defil: number;
    /** Abscisse autour de laquelle les lettres grossissent quand la bande change de taille : l'axe du flacon. */
    ancre: number;
    /** Bord droit de la colonne de texte posée à côté du flacon (0 s'il n'y en a pas) : les lettres s'y font discrètes. */
    colonne: number;
  }): void;
  dispose(): void;
}

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0); // plein écran, tout au fond
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 uTaille;
  uniform vec2 uCentre;
  uniform float uRayon;
  uniform vec2 uBande;     // centre, hauteur
  uniform vec3 uVoiles;    // fond, halo, lettres
  uniform float uDefil;    // défilement, en hauteurs de bande (ramené à une répétition du texte)
  uniform float uAncre;    // abscisse de l'axe du flacon, en pixels
  uniform float uColonne;  // bord droit de la colonne de texte, en pixels (0 = aucune)
  uniform float uRapport;  // largeur / hauteur d'une répétition du texte
  uniform sampler2D uTexte;
  uniform vec3 uNoir;
  uniform vec3 uOr;
  uniform vec3 uOrClair;

  float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uTaille;       // pixels, origine en haut à gauche
    vec2 d = (p - uCentre) / uRayon;

    // Halo doré : une lueur serrée derrière le flacon, qui détache sa silhouette. Elle s'éteint avant les bords de l'écran :
    // partout ailleurs, le noir du site.
    float halo = exp(-dot(d, d * vec2(1.0, 0.65)) * 8.0);
    vec3 c = uNoir + uOr * halo * 0.045 * uVoiles.y;

    // Lettres géantes au filet d'or : à peine visibles sur les côtés, elles s'allument en passant derrière le flacon,
    // où leur intérieur se teinte aussi d'une lueur.
    float v = (p.y - (uBande.x - 0.5 * uBande.y)) / uBande.y;
    float u = ((p.x - uAncre) / uBande.y + uDefil) / uRapport;
    vec2 encre = texture2D(uTexte, vec2(u, 1.0 - v)).rg * step(0.0, v) * step(v, 1.0); // r : plein, g : filet
    float projecteur = exp(-d.x * d.x * 7.5 - d.y * d.y * 2.0);
    vec3 dorure = mix(uOrClair, uOr, smoothstep(0.15, 0.9, v));
    // Sous la colonne de texte, elles restent en filigrane : le texte doit se lire sans effort.
    float discret = uColonne > 0.0 ? mix(0.16, 1.0, smoothstep(uColonne - 0.02 * uTaille.x, uColonne + 0.07 * uTaille.x, p.x)) : 1.0;
    c += dorure * (encre.g * mix(0.1, 0.8, projecteur) + encre.r * 0.028 * projecteur) * discret * uVoiles.z;

    gl_FragColor = vec4(c, uVoiles.x);
    #include <colorspace_fragment>
    // Tramage : sans lui, un dégradé aussi sombre fait des marches visibles.
    gl_FragColor.rgb += (grain(gl_FragCoord.xy) - 0.5) / 255.0;
  }
`;

/**
 * Dessine le texte une fois, dans la police des titres du site, pour en faire une bande qui se répète.
 * Canal rouge : l'intérieur des lettres. Canal vert : leur contour, un filet fin.
 */
function bandeTexte(texte: string, police: string, hauteur: number): { texture: THREE.CanvasTexture; rapport: number } {
  const toile = document.createElement('canvas');
  const ctx = toile.getContext('2d')!;
  const corps = Math.round(hauteur * 0.78);
  const fonte = `600 ${corps}px ${police}`;
  ctx.font = fonte;
  const motif = `${texte}  ✦  `;
  const largeur = Math.ceil(ctx.measureText(motif).width);
  toile.width = largeur;
  toile.height = hauteur;
  // Fond noir opaque : chaque canal ne contient alors que ce qu'on y dessine.
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.font = fonte; // changer la taille de la toile remet le pinceau à zéro
  ctx.textBaseline = 'alphabetic';
  ctx.globalCompositeOperation = 'lighter';
  // Les capitales (accent compris) sont centrées dans la hauteur.
  const m = ctx.measureText('É');
  const y = (hauteur + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = '#f00';
  ctx.fillText(motif, 0, y);
  ctx.strokeStyle = '#0f0';
  ctx.lineWidth = Math.max(2, hauteur * 0.0065);
  ctx.lineJoin = 'round';
  // Le motif est tracé trois fois, décalé d'une largeur : le filet d'une lettre coupée au bord se referme sur la répétition.
  for (const dx of [-largeur, 0, largeur]) ctx.strokeText(motif, dx, y);
  const texture = new THREE.CanvasTexture(toile);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return { texture, rapport: largeur / hauteur };
}

export function createFond(o: { texte: string; police: string; quality: 'high' | 'low' }): Fond {
  const { texture, rapport } = bandeTexte(o.texte, o.police, o.quality === 'high' ? 512 : 256);
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTaille: { value: new THREE.Vector2(1, 1) },
      uCentre: { value: new THREE.Vector2() },
      uRayon: { value: 1 },
      uBande: { value: new THREE.Vector2() },
      uVoiles: { value: new THREE.Vector3() },
      uDefil: { value: 0 },
      uAncre: { value: 0 },
      uColonne: { value: 0 },
      uRapport: { value: rapport },
      uTexte: { value: texture },
      uNoir: { value: new THREE.Color('#050505') },
      uOr: { value: new THREE.Color('#d4a537') },
      uOrClair: { value: new THREE.Color('#f3dc97') },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  mesh.visible = false;

  const u = material.uniforms;
  return {
    mesh,
    set(v) {
      mesh.visible = v.fond > 0.001;
      // Fond plein : la pièce passe parmi les objets opaques, ceux que le verre réfracte.
      const opaque = v.fond >= 1;
      if (material.transparent === opaque) { material.transparent = !opaque; material.needsUpdate = true; }
      u.uTaille.value.set(v.largeur, v.hauteur);
      u.uCentre.value.set(v.cx, v.cy);
      u.uRayon.value = v.rayon;
      u.uBande.value.set(v.bandeY, v.bandeH);
      u.uVoiles.value.set(v.fond, v.halo, v.lettres);
      u.uDefil.value = v.defil % rapport; // le texte se répète : inutile de laisser grandir le nombre
      u.uAncre.value = v.ancre;
      u.uColonne.value = v.colonne;
    },
    dispose() { geometry.dispose(); material.dispose(); texture.dispose(); },
  };
}
