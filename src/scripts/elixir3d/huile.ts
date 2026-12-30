/**
 * L'huile dorée de l'élixir : la matière des gouttes et de la colonne d'huile dans la pipette.
 *
 * Une goutte d'huile se peint comme le font les photographes : un corps ambré sombre au centre
 * (on y voit le fond noir à travers), un croissant lumineux du côté opposé à la lumière
 * (c'est la lumière qui a traversé la goutte), et un reflet net de la boîte à lumière.
 */
import * as THREE from 'three';

const VERTEX = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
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
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uEclat; // force des reflets et de la lumière qui traverse
  uniform float uLueur; // lumière propre : l'huile serrée dans un tube fin, éclairée de dos, paraît lumineuse
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec3 N = normalize(vN);
    vec3 V = normalize(vV);
    float face = max(dot(N, V), 0.0);
    float bord = pow(1.0 - face, 3.0);

    vec3 ambreSombre = vec3(0.115, 0.032, 0.0015);
    vec3 ambre = vec3(1.0, 0.46, 0.03);
    vec3 orClair = vec3(1.0, 0.8, 0.36);

    // Corps : un ambre profond, on y devine le fond noir.
    vec3 c = ambreSombre * (0.7 + 0.6 * (1.0 - face)) + mix(ambre, orClair, 0.25) * pow(face, 1.3) * uLueur;
    // La lumière entre en haut à gauche et ressort en bas à droite : croissant lumineux.
    float traverse = pow(max(dot(N, normalize(vec3(0.5, -0.74, 0.3))), 0.0), 1.6);
    c += ambre * traverse * 1.25 * uEclat + orClair * pow(traverse, 3.5) * 0.9 * uEclat;
    // Sur le pourtour, la lumière ne passe plus : fin cerne sombre, comme sur une vraie goutte.
    c *= mix(0.3, 1.0, smoothstep(0.0, 0.3, face));
    // Reflets : la boîte à lumière (bord net) et un point brillant.
    vec3 R = reflect(-V, N);
    float boite = smoothstep(0.87, 0.915, dot(R, normalize(vec3(-0.62, 0.52, 0.59))));
    float point = pow(max(dot(R, normalize(vec3(-0.5, 0.78, 0.38))), 0.0), 260.0);
    c += vec3(1.0, 0.97, 0.9) * (boite * 0.42 + point * 2.6) * uEclat;
    // Liseré doré très fin.
    c += orClair * pow(bord, 1.6) * 0.16;

    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }
`;

export function createMatiereHuile(eclat = 1, lueur = 0): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uEclat: { value: eclat }, uLueur: { value: lueur } },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    toneMapped: false,
  });
}
