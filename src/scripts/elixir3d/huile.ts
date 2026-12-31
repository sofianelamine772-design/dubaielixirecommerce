/**
 * L'huile dorée de l'élixir : la matière des gouttes et de la colonne d'huile dans la pipette.
 *
 * Une huile claire se peint comme le font les photographes sur fond noir : on voit le fond sombre à travers
 * son centre (un ambre profond), la lumière qui l'a traversée ressort près des bords, du côté opposé à l'éclairage,
 * et la boîte à lumière s'y reflète en un éclat net. La teinte est celle de la vraie huile : un or paille.
 */
import * as THREE from 'three';

const VERTEX = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    vec4 p = vec4(position, 1.0);
    vec3 n = normal;
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      n = mat3(instanceMatrix) * n;
    #endif
    vec4 mv = modelViewMatrix * p;
    vN = normalMatrix * n;
    vV = -mv.xyz;
    vY = position.y;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uEclat; // force des reflets et de la lumière qui traverse
  uniform float uHaut;  // hauteur de la surface de l'huile, dans le repère de la pièce (colonne de la pipette)
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vV);
    float face = clamp(dot(N, V), 0.0, 1.0);
    float bord = 1.0 - face;

    vec3 profond = vec3(0.075, 0.042, 0.004);
    vec3 dore = vec3(0.86, 0.56, 0.085);
    vec3 clair = vec3(1.0, 0.85, 0.42);

    #ifdef COLONNE
      // Colonne d'huile dans le tube : un liquide transparent devant un fond noir. Son centre laisse voir le fond
      // (un ambre sombre) ; la lumière des contre-jours la traverse et ressort en deux bandes dorées près des bords,
      // la plus vive du côté opposé à l'éclairage.
      float bande = smoothstep(0.26, 0.56, face) * (1.0 - smoothstep(0.6, 0.9, face));
      float cote = dot(N, normalize(vec3(0.86, -0.3, 0.0)));
      vec3 c = vec3(0.2, 0.105, 0.012) * (0.55 + 0.45 * face);
      c += dore * bande * (0.6 + 0.32 * cote) * uEclat;
      c += clair * bande * bande * max(cote, 0.0) * 0.4 * uEclat;
      // Le reflet de la grande boîte à lumière : un trait net qui court le long de la colonne.
      float trait = dot(N, normalize(vec3(-0.34, 0.1, 0.93)));
      c += vec3(1.0, 0.97, 0.9) * (smoothstep(0.988, 0.997, trait) * 0.6 + smoothstep(0.93, 0.995, trait) * 0.1) * uEclat;
    #else
      // Goutte : un doré profond, on y devine le fond noir.
      vec3 c = profond * (0.6 + 0.9 * bord);
      // La lumière entre en haut à gauche et ressort en bas à droite : un croissant serré contre le bord.
      float t = max(dot(N, normalize(vec3(0.5, -0.74, 0.3))), 0.0);
      float t3 = t * t * t;
      c += (dore * t3 * 1.2 + clair * t3 * t3 * t * t * 0.9) * uEclat;
    #endif
    // Sur le pourtour, la lumière ne passe plus : fin cerne sombre, comme sur une vraie goutte.
    c *= mix(0.22, 1.0, smoothstep(0.0, 0.34, face));
    // Reflets : la boîte à lumière, petite et nette, et un point brillant.
    vec3 R = reflect(-V, N);
    float boite = smoothstep(0.962, 0.982, dot(R, normalize(vec3(-0.62, 0.52, 0.59))));
    float point = pow(max(dot(R, normalize(vec3(-0.5, 0.78, 0.38))), 0.0), 320.0);
    c += vec3(1.0, 0.98, 0.93) * (boite * 0.8 + point * 2.2) * uEclat;
    // Liseré doré très fin.
    c += clair * bord * bord * bord * 0.14;
    // Surface de l'huile dans la pipette : le ménisque accroche la lumière.
    float menisque = smoothstep(uHaut - 0.016, uHaut - 0.002, vY);
    c = mix(c, clair * (0.5 + 0.5 * face), menisque * 0.85);

    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * eclat : force des reflets. colonne : hauteur de la surface de l'huile dans le repère de la pièce, pour la colonne
 * d'huile de la pipette (son ménisque y est dessiné) ; sans elle, la matière est celle d'une goutte.
 */
export function createMatiereHuile(eclat = 1, colonne?: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uEclat: { value: eclat }, uHaut: { value: colonne ?? 1e6 } },
    defines: colonne === undefined ? {} : { COLONNE: '' },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    toneMapped: false,
  });
}
