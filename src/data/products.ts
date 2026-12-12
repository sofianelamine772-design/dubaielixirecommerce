/**
 * Catalogue. Chaque produit génère sa fiche, sa carte, son visuel et ses données Google.
 *
 * À VÉRIFIER avant mise en ligne : prix, contenances, ingrédients et notes parfumées
 * sont des valeurs de départ, à remplacer par les vraies.
 *
 * Photos : les fichiers de /public/produits/ (AVIF + copie JPG) sont fabriqués par « npm run photos » à partir
 * de src/assets/photos/. Sans `image`, un visuel est dessiné (accessoires).
 */
export type Variant = { id: string; label: string; price: number; compareAt?: number };

export type Category = 'elixirs' | 'accessoires' | 'coffrets';
export const categories: { id: Category; label: string; title: string; intro: string }[] = [
  { id: 'coffrets', label: 'Coffrets et kits', title: 'Coffrets et kits', intro: 'Les routines complètes, à prix réduit.' },
  { id: 'elixirs', label: 'Élixirs', title: 'Les élixirs', intro: 'L’huile de pousse parfumée, pour cheveux et barbe.' },
  { id: 'accessoires', label: 'Accessoires', title: 'Les accessoires', intro: 'Les outils qui préparent la peau, taillent et disciplinent.' },
];

export type Product = {
  slug: string;
  name: string;
  short: string;
  kicker: string;
  badge?: string;
  image?: string;
  /** Autres photos de la fiche produit (la première est l'image principale) */
  gallery?: string[];
  category: Category;
  /** Visuel dessiné tant qu'il n'y a pas de photo */
  art: { kind: 'bottle' | 'duo' | 'roller' | 'trimmer' | 'brush' | 'kit'; liquid?: string; glow: string };
  seoTitle: string;
  seoDescription: string;
  intro: string;
  benefits: { title: string; text: string }[];
  usage: { title: string; text: string }[];
  scent?: { top: string; heart: string; base: string };
  ingredients?: string;
  /** Caractéristiques techniques (accessoires) */
  specs?: string[];
  variants: Variant[];
  faq: { q: string; a: string }[];
};

export const products: Product[] = [
  {
    slug: 'kit-pousse-complet',
    name: 'Kit Pousse Complet',
    kicker: 'Élixir + derma roller',
    category: 'coffrets',
    short: 'L’Élixir de Pousse et le Derma Roller réunis : la routine pousse complète pour la barbe et le cuir chevelu.',
    image: '/produits/kit-pousse-complet.avif',
    gallery: ['/produits/kit-pousse-complet.avif', '/produits/kit-usage.avif', '/produits/ambiance-miroir.avif'],
    art: { kind: 'kit', liquid: '#c98a1e', glow: '#d4a537' },
    seoTitle: 'Kit pousse barbe : élixir de pousse + derma roller',
    seoDescription:
      'Kit Pousse Complet Dubai Elixir : huile de pousse parfumée et derma roller 0,5 mm pour la barbe et le cuir chevelu. La routine pousse complète à prix réduit.',
    intro:
      'La routine que l’on recommande aux barbes clairsemées. Le Derma Roller prépare la peau une à deux fois par semaine, l’Élixir de Pousse la nourrit les autres soirs. Deux outils, un seul objectif : une barbe visuellement plus pleine.',
    benefits: [
      { title: 'La routine complète', text: 'Le roller prépare la peau, l’élixir la nourrit : les deux gestes se renforcent.' },
      { title: 'Prix kit', text: 'Moins cher que l’élixir et le roller achetés séparément.' },
      { title: 'Barbe et cuir chevelu', text: 'Le même kit sert pour les zones clairsemées de la barbe et le dessus du crâne.' },
      { title: 'Mode d’emploi inclus', text: 'Le calendrier semaine par semaine est détaillé dans le rituel.' },
    ],
    usage: [
      { title: '1 à 2 soirs par semaine', text: 'Passez le Derma Roller sur peau propre et sèche, sans appuyer.' },
      { title: 'Les autres soirs', text: 'Massez 3 à 5 gouttes d’Élixir de Pousse pendant deux minutes.' },
      { title: 'Laissez la peau se reposer', text: 'Pas d’élixir juste après le roller : attendez le lendemain.' },
    ],
    scent: { top: 'Bergamote, safran', heart: 'Rose, oud', base: 'Ambre, musc' },
    ingredients: 'Voir la composition de l’Élixir de Pousse sur sa fiche.',
    specs: ['1 Élixir de Pousse 30 ml', '1 Derma Roller 0,5 mm avec étui'],
    variants: [{ id: 'kit', label: 'Élixir 30 ml + roller', price: 24.99, compareAt: 30.99 }],
    faq: [
      {
        q: 'Peut-on appliquer l’élixir juste après le derma roller ?',
        a: 'Nous conseillons d’attendre le lendemain. Après le roller, la peau est sensibilisée : laissez-la s’apaiser avant d’appliquer une huile parfumée.',
      },
      {
        q: 'En combien de temps voit-on la différence ?',
        a: 'Comptez 6 à 8 semaines de routine régulière. Prenez une photo le premier jour pour comparer.',
      },
    ],
  },
  {
    slug: 'elixir-de-pousse',
    name: 'Élixir de Pousse',
    kicker: 'Cheveux & barbe',
    short: 'L’huile concentrée qui accompagne la pousse et densifie l’apparence des cheveux et de la barbe.',
    category: 'elixirs',
    image: '/produits/ambiance-salon.avif',
    gallery: ['/produits/ambiance-salon.avif', '/produits/ambiance-miroir.avif', '/produits/kit-usage.avif'],
    art: { kind: 'bottle', liquid: '#c98a1e', glow: '#d4a537' },
    seoTitle: 'Élixir de Pousse cheveux et barbe | Huile de pousse parfumée',
    seoDescription:
      'Élixir de Pousse Dubai Elixir : huile de pousse parfumée pour cheveux et barbe. Nourrit le poil et la fibre, apporte de la densité visuelle et un sillage oriental.',
    intro:
      'Notre élixir signature. Une huile de pousse pensée pour les barbes clairsemées et les cheveux fatigués : quelques gouttes massées chaque soir nourrissent la peau et la fibre, pour une barbe visuellement plus pleine et des longueurs plus fortes. Le tout dans un parfum oriental qui tient.',
    benefits: [
      { title: 'Accompagne la pousse', text: 'Un massage quotidien stimule le cuir chevelu et la peau sous la barbe, là où tout commence.' },
      { title: 'Densité visible', text: 'Le poil est gainé et nourri : la barbe paraît plus pleine, les cheveux plus épais.' },
      { title: 'Moins de casse', text: 'Une fibre nourrie casse moins. Vous gardez la longueur que vous gagnez.' },
      { title: 'Parfum qui tient', text: 'Un sillage chaud et oriental, présent sans être entêtant.' },
    ],
    usage: [
      { title: 'Dosez', text: '3 à 5 gouttes pour la barbe, une demi-pipette pour le cuir chevelu.' },
      { title: 'Massez', text: 'Du bout des doigts, 2 minutes, en mouvements circulaires sur la peau.' },
      { title: 'Laissez agir', text: 'Sans rinçage sur la barbe. Sur cheveux, en bain d’huile avant le shampoing ou la nuit.' },
    ],
    scent: { top: 'Bergamote, safran', heart: 'Rose, oud', base: 'Ambre, musc' },
    ingredients:
      'Huile de ricin, huile de nigelle, huile d’argan, huile de jojoba, huile de moutarde, vitamine E, parfum.',
    variants: [
      { id: '30ml', label: '30 ml', price: 20 },
    ],
    faq: [
      {
        q: 'En combien de temps voit-on des résultats ?',
        a: 'Le poil et le cheveu poussent d’environ un centimètre par mois. Comptez 4 à 8 semaines d’application régulière pour juger de la différence, selon votre nature de poil.',
      },
      {
        q: 'L’élixir convient-il aux barbes clairsemées ?',
        a: 'Oui, c’est son premier usage. Appliquez-le chaque soir en insistant sur les zones moins fournies, en massant bien la peau.',
      },
      {
        q: 'Est-ce que ça graisse ?',
        a: 'Bien dosé, non. Commencez par 3 gouttes pour la barbe : il vaut mieux en remettre que trop en mettre.',
      },
    ],
  },
  {
    slug: 'duo-rituel',
    name: 'Le Duo Rituel',
    kicker: '2 élixirs + derma roller',
    short: 'Deux Élixirs de Pousse et un Derma Roller : la routine pousse complète pour plusieurs mois, livraison offerte.',
    category: 'coffrets',
    image: '/produits/duo-rituel.avif',
    gallery: ['/produits/duo-rituel.avif', '/produits/kit-pousse-complet.avif', '/produits/kit-usage.avif'],
    art: { kind: 'kit', liquid: '#c98a1e', glow: '#d4a537' },
    seoTitle: 'Coffret Duo Rituel : 2 élixirs de pousse + derma roller',
    seoDescription:
      'Le Duo Rituel Dubai Elixir : deux Élixirs de Pousse 30 ml et un Derma Roller 0,5 mm pour la barbe et les cheveux. La routine pousse complète, livraison offerte.',
    intro:
      'Le coffret pour ceux qui s’y mettent sérieusement. Deux flacons d’Élixir de Pousse pour tenir la durée, et le Derma Roller qui prépare la peau une à deux fois par semaine. Tout ce qu’il faut pour une barbe visuellement plus pleine et des cheveux plus forts, livré chez vous sans frais.',
    benefits: [
      { title: 'La routine complète', text: 'Le roller prépare la peau, l’élixir la nourrit : les deux gestes se renforcent.' },
      { title: 'Deux flacons', text: 'De quoi tenir plusieurs mois de massage quotidien, sans rupture.' },
      { title: 'Livraison offerte', text: '40 € tout compris, au lieu de 50,99 € pour les trois produits achetés séparément.' },
      { title: 'Idée cadeau', text: 'Un coffret prêt à offrir, pour lui comme pour elle.' },
    ],
    usage: [
      { title: 'Chaque soir', text: 'Massez 3 à 5 gouttes d’Élixir de Pousse pendant deux minutes.' },
      { title: '1 à 2 soirs par semaine', text: 'Passez le Derma Roller sur peau propre et sèche, sans appuyer.' },
      { title: 'Laissez la peau se reposer', text: 'Pas d’élixir juste après le roller : attendez le lendemain.' },
    ],
    scent: { top: 'Bergamote, safran', heart: 'Rose, oud', base: 'Ambre, musc' },
    ingredients: 'Voir la composition de l’Élixir de Pousse sur sa fiche.',
    specs: ['2 Élixirs de Pousse 30 ml', '1 Derma Roller 0,5 mm avec étui'],
    variants: [{ id: 'coffret', label: '2 élixirs 30 ml + roller', price: 40, compareAt: 50.99 }],
    faq: [
      {
        q: 'Combien de temps dure le coffret ?',
        a: 'En usage quotidien sur la barbe, comptez environ trois à quatre mois avec les deux flacons de 30 ml.',
      },
      {
        q: 'Peut-on appliquer l’élixir juste après le derma roller ?',
        a: 'Nous conseillons d’attendre le lendemain. Après le roller, la peau est sensibilisée : laissez-la s’apaiser avant d’appliquer une huile parfumée.',
      },
    ],
  },
  {
    slug: 'derma-roller',
    name: 'Derma Roller',
    kicker: 'Barbe & cuir chevelu',
    category: 'accessoires',
    short: 'Le rouleau à micro-aiguilles 0,5 mm qui prépare la peau de la barbe et du cuir chevelu.',
    image: '/produits/derma-roller.avif',
    gallery: ['/produits/derma-roller.avif', '/produits/kit-usage.avif'],
    art: { kind: 'roller', glow: '#d4a537' },
    seoTitle: 'Derma roller barbe et cheveux 0,5 mm',
    seoDescription:
      'Derma Roller Dubai Elixir : rouleau à micro-aiguilles 0,5 mm pour la barbe et le cuir chevelu. Le complément de l’huile de pousse, livré avec son étui.',
    intro:
      'Le derma roller est l’outil de ceux qui prennent la pousse au sérieux. Ses micro-aiguilles de 0,5 mm stimulent la peau en surface, là où la barbe peine à se remplir. Utilisé une à deux fois par semaine, il complète le massage à l’Élixir de Pousse.',
    benefits: [
      { title: 'Stimule la peau', text: 'Le passage du rouleau active la microcirculation des zones clairsemées.' },
      { title: 'Aiguilles 0,5 mm', text: 'La longueur de référence pour un usage à domicile sur la barbe.' },
      { title: 'Prise en main sûre', text: 'Manche lesté et antidérapant pour un geste régulier, sans à-coups.' },
      { title: 'Étui de protection', text: 'Les aiguilles restent propres et protégées entre deux utilisations.' },
    ],
    usage: [
      { title: 'Désinfectez', text: 'Trempez la tête 5 minutes dans de l’alcool à 70°, avant et après chaque usage.' },
      { title: 'Roulez sans appuyer', text: '4 à 5 passages par zone : vertical, horizontal, puis en diagonale. Peau propre et sèche.' },
      { title: 'Espacez', text: '1 à 2 fois par semaine maximum. Appliquez l’élixir le lendemain, pas juste après.' },
    ],
    specs: [
      '540 micro-aiguilles de 0,5 mm',
      'Tête à remplacer après 10 à 15 utilisations',
      'Livré avec étui de protection',
      'Usage strictement personnel',
    ],
    variants: [{ id: '05mm', label: '0,5 mm', price: 10.99 }],
    faq: [
      {
        q: 'Est-ce que le derma roller fait mal ?',
        a: 'À 0,5 mm et sans appuyer, on ressent des picotements, pas de douleur. Une légère rougeur peut apparaître et disparaît en quelques heures.',
      },
      {
        q: 'Qui ne doit pas l’utiliser ?',
        a: 'N’utilisez pas le derma roller sur une peau irritée, blessée, avec de l’acné active, de l’eczéma ou du psoriasis. En cas de doute, demandez l’avis d’un dermatologue. Ne le prêtez jamais.',
      },
      {
        q: 'Quand faut-il le remplacer ?',
        a: 'Après 10 à 15 utilisations, ou dès qu’une aiguille semble tordue. Des aiguilles émoussées abîment la peau.',
      },
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)!;
export const productImage = (p: Product) => p.image ?? `/visuels/${p.slug}.svg`;
/** Version JPG de la photo, pour ce qui ne lit pas l'AVIF partout (Stripe, Google, aperçus de partage). */
export const productImageJpg = (p: Product) => productImage(p).replace(/\.avif$/, '.jpg');
export const byCategory = (c: Category) => products.filter((p) => p.category === c);
export const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price));

export const generalFaq = [
  {
    q: 'À quoi sert un élixir de pousse ?',
    a: 'C’est une huile concentrée que l’on masse sur le cuir chevelu ou sous la barbe. Elle nourrit la peau et gaine le poil : la pousse est accompagnée, la casse diminue et l’ensemble paraît plus dense.',
  },
  {
    q: 'Le même élixir convient-il aux cheveux et à la barbe ?',
    a: 'Oui. Nos formules sont pensées pour les deux : seule la dose change, quelques gouttes pour la barbe, une demi-pipette pour les cheveux.',
  },
  {
    q: 'Les élixirs conviennent-ils aux femmes ?',
    a: 'Bien sûr. Sur cheveux, en bain d’huile ou en soin des longueurs, ils s’utilisent de la même façon pour tout le monde.',
  },
  {
    q: 'Quels sont les délais de livraison ?',
    a: 'Les commandes sont expédiées sous 24 h et livrées en 2 à 4 jours ouvrés en France métropolitaine. La livraison est offerte dès 40 € d’achat.',
  },
  {
    q: 'Comment conserver mon élixir ?',
    a: 'À l’abri de la lumière et de la chaleur, flacon bien fermé. Utilisez-le dans les 12 mois après ouverture.',
  },
  {
    q: 'Puis-je l’utiliser sur une peau sensible ?',
    a: 'Faites un essai dans le pli du coude 24 h avant la première utilisation. En cas de réaction, n’utilisez pas le produit.',
  },
];
