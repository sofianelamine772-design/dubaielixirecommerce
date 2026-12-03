/**
 * Réglages globaux de la boutique.
 * Tout ce qui est commercial (contact, livraison, seuils) se change ici.
 */
export const site = {
  name: 'Dubai Elixir',
  domain: 'dubaielixir.com',
  url: 'https://dubaielixir.com',
  tagline: 'Élixirs de pousse et de soin parfumés pour cheveux et barbe',
  description:
    "Dubai Elixir : l'élixir de pousse et de soin parfumé pour cheveux et barbe. Des huiles aux notes orientales pour nourrir, faire briller et parfumer, au quotidien.",
  locale: 'fr_FR',
  lang: 'fr',

  // À VÉRIFIER : adresse de contact utilisée pour recevoir les commandes.
  contactEmail: 'contact@dubaielixir.com',

  socials: {
    snapchat: { handle: 'Dubaielixir', url: 'https://www.snapchat.com/add/dubaielixir' },
    tiktok: { handle: 'Dubaielixir', url: 'https://www.tiktok.com/@dubaielixir' },
  },

  // À VÉRIFIER : conditions de livraison (montants en euros).
  shipping: {
    freeFrom: 40,
    /** Point Relais ou Locker Mondial Relay */
    relayRate: 4.59,
    /** Livraison à domicile */
    flatRate: 4.59,
    delay: '2 à 4 jours ouvrés',
    zone: 'France métropolitaine',
  },

  // À REMPLACER : votre code Enseigne Mondial Relay (fourni à l'ouverture du compte pro).
  // « BDTEST » est le code de démonstration public du widget.
  mondialRelay: { brand: 'BDTEST' },

  announcements: [
    'Livraison offerte dès 40 € d’achat',
    'Livraison en Point Relais et Locker Mondial Relay',
    'Cheveux et barbe : un seul élixir, deux rituels',
  ],
};

export const nav = [
  { label: 'Boutique', href: '/boutique/' },
  { label: 'Élixirs', href: '/boutique/#elixirs' },
  { label: 'Accessoires', href: '/boutique/#accessoires' },
  { label: 'Coffrets', href: '/boutique/#coffrets' },
  { label: 'Le rituel', href: '/rituel/' },
  { label: 'Journal', href: '/journal/' },
];

export const euro = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
