/**
 * Catalogue. Chaque produit génère sa fiche, sa carte, son visuel et ses données Google.
 *
 * À VÉRIFIER avant mise en ligne : prix, contenances, ingrédients et notes parfumées
 * sont des valeurs de départ, à remplacer par les vraies.
 *
 * Photos : les fichiers de /public/produits/ sont fabriqués par « npm run photos » à partir
 * de src/assets/photos/. Sans `image`, un visuel est dessiné (accessoires).
 */
export type Variant = { id: string; label: string; price: number; compareAt?: number };

export type Category = 'elixirs' | 'accessoires' | 'coffrets';
export const categories: { id: Category; label: string; title: string; intro: string }[] = [
  { id: 'elixirs', label: 'Élixirs', title: 'Les élixirs', intro: 'Les huiles de pousse et de soin parfumées, pour cheveux et barbe.' },
  { id: 'accessoires', label: 'Accessoires', title: 'Les accessoires', intro: 'Les outils qui préparent la peau, taillent et disciplinent.' },
  { id: 'coffrets', label: 'Coffrets et kits', title: 'Coffrets et kits', intro: 'Les routines complètes, à prix réduit.' },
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
    slug: 'elixir-de-pousse',
    name: 'Élixir de Pousse',
    kicker: 'Cheveux & barbe',
    badge: 'Best-seller',
    short: 'L’huile concentrée qui accompagne la pousse et densifie l’apparence des cheveux et de la barbe.',
    category: 'elixirs',
    image: '/produits/elixir-de-pousse.jpg',
    gallery: ['/produits/elixir-de-pousse.jpg', '/produits/ambiance-salon.jpg', '/produits/ambiance-miroir.jpg'],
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
      { id: '30ml', label: '30 ml', price: 19.9 },
      { id: '50ml', label: '50 ml', price: 29.9 },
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
    slug: 'elixir-de-soin-parfume',
    name: 'Élixir de Soin Parfumé',
    kicker: 'Cheveux & barbe',
    badge: 'Nouveau',
    short: 'Le soin quotidien qui adoucit, fait briller et parfume les cheveux et la barbe toute la journée.',
    category: 'elixirs',
    image: '/produits/ambiance-marbre.jpg',
    gallery: ['/produits/ambiance-marbre.jpg', '/produits/ambiance-soin.jpg', '/produits/elixir-de-pousse.jpg'],
    art: { kind: 'bottle', liquid: '#a8572a', glow: '#e0a86a' },
    seoTitle: 'Élixir de Soin Parfumé cheveux et barbe | Huile parfumée',
    seoDescription:
      'Élixir de Soin Parfumé Dubai Elixir : huile de soin parfumée pour cheveux et barbe. Adoucit, discipline, fait briller et laisse un parfum oriental longue tenue.',
    intro:
      'Le geste de finition. Une huile légère qui discipline la barbe, dompte les frisottis et dépose sur les cheveux un voile brillant et parfumé. Elle pénètre vite, ne colle pas, et son parfum vous suit jusqu’au soir.',
    benefits: [
      { title: 'Douceur immédiate', text: 'La barbe rêche s’assouplit dès la première application. Fini les démangeaisons.' },
      { title: 'Brillance sans gras', text: 'Un fini satiné, jamais huileux, sur cheveux comme sur barbe.' },
      { title: 'Parfum longue tenue', text: 'Des notes orientales qui restent dans le poil plusieurs heures.' },
      { title: 'Discipline', text: 'Les poils rebelles et les frisottis se placent, la coupe reste nette.' },
    ],
    usage: [
      { title: 'Chauffez', text: '2 à 4 gouttes au creux de la main, frottez pour réchauffer l’huile.' },
      { title: 'Appliquez', text: 'Sur barbe sèche ou cheveux essorés, de la racine vers les pointes.' },
      { title: 'Coiffez', text: 'Peignez ou brossez pour répartir. Pas de rinçage.' },
    ],
    scent: { top: 'Cardamome, poivre rose', heart: 'Oud, cuir doux', base: 'Vanille, bois de santal' },
    ingredients:
      'Huile d’argan, huile de jojoba, huile d’amande douce, huile de pépins de raisin, vitamine E, parfum.',
    variants: [
      { id: '30ml', label: '30 ml', price: 17.9 },
      { id: '50ml', label: '50 ml', price: 26.9 },
    ],
    faq: [
      {
        q: 'Peut-on l’utiliser tous les jours ?',
        a: 'Oui, il est fait pour ça. Une application le matin suffit, deux si votre barbe est très sèche.',
      },
      {
        q: 'Le parfum est-il fort ?',
        a: 'Il est présent mais pas envahissant : on le sent de près, il ne remplace pas votre parfum et ne le couvre pas.',
      },
      {
        q: 'Convient-il aux cheveux bouclés ou crépus ?',
        a: 'Oui. Appliquez-le sur cheveux humides pour sceller l’hydratation, puis sur cheveux secs en finition.',
      },
    ],
  },
  {
    slug: 'duo-rituel',
    name: 'Le Duo Rituel',
    kicker: 'Coffret pousse + soin',
    badge: 'Économisez 15 %',
    short: 'Les deux élixirs réunis : la pousse le soir, le soin parfumé le matin. Le rituel complet.',
    category: 'coffrets',
    image: '/produits/duo-rituel.jpg',
    gallery: ['/produits/duo-rituel.jpg', '/produits/ambiance-salon.jpg', '/produits/ambiance-soin.jpg'],
    art: { kind: 'duo', glow: '#d4a537' },
    seoTitle: 'Coffret Duo Rituel : élixir de pousse + soin parfumé',
    seoDescription:
      'Le Duo Rituel Dubai Elixir réunit l’Élixir de Pousse et l’Élixir de Soin Parfumé pour cheveux et barbe. Le rituel complet matin et soir, à prix réduit.',
    intro:
      'Tout le rituel Dubai Elixir dans un seul coffret. L’Élixir de Pousse travaille la nuit, l’Élixir de Soin Parfumé prend le relais le matin. Deux gestes, une barbe plus dense, des cheveux plus forts et un parfum qui vous ressemble.',
    benefits: [
      { title: 'Le rituel complet', text: 'Pousse le soir, soin le matin : les deux élixirs se complètent.' },
      { title: 'Prix coffret', text: '15 % d’économie par rapport à l’achat des deux flacons séparés.' },
      { title: 'Idée cadeau', text: 'Un coffret prêt à offrir, pour lui comme pour elle.' },
      { title: 'Deux parfums accordés', text: 'Les deux sillages ont été pensés pour se superposer.' },
    ],
    usage: [
      { title: 'Le soir', text: 'Élixir de Pousse : massez 2 minutes sur la peau, laissez agir toute la nuit.' },
      { title: 'Le matin', text: 'Élixir de Soin Parfumé : quelques gouttes sur barbe et longueurs.' },
      { title: 'Chaque semaine', text: 'Un bain d’huile de 30 minutes avant le shampoing pour les cheveux.' },
    ],
    scent: { top: 'Bergamote, cardamome', heart: 'Rose, oud', base: 'Ambre, vanille, musc' },
    ingredients: 'Voir la composition de chaque élixir sur sa fiche.',
    variants: [
      { id: '2x30ml', label: '2 × 30 ml', price: 31.9, compareAt: 37.8 },
      { id: '2x50ml', label: '2 × 50 ml', price: 47.9, compareAt: 56.8 },
    ],
    faq: [
      {
        q: 'Peut-on mélanger les deux élixirs ?',
        a: 'Mieux vaut les alterner : la pousse le soir pour laisser agir, le soin le matin pour le fini et le parfum.',
      },
      {
        q: 'Combien de temps dure le coffret ?',
        a: 'En usage quotidien sur la barbe, comptez environ deux mois pour le format 2 × 30 ml.',
      },
    ],
  },
{
    slug: 'kit-pousse-complet',
    name: 'Kit Pousse Complet',
    kicker: 'Élixir + derma roller',
    badge: 'Le plus efficace',
    category: 'coffrets',
    short: 'L’Élixir de Pousse et le Derma Roller réunis : la routine pousse complète pour la barbe et le cuir chevelu.',
    image: '/produits/kit-pousse-complet.jpg',
    gallery: ['/produits/kit-pousse-complet.jpg', '/produits/ambiance-miroir.jpg'],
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
    variants: [{ id: 'kit', label: 'Élixir 30 ml + roller', price: 29.9, compareAt: 34.8 }],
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
    slug: 'derma-roller',
    name: 'Derma Roller',
    kicker: 'Barbe & cuir chevelu',
    badge: 'Nouveau',
    category: 'accessoires',
    short: 'Le rouleau à micro-aiguilles 0,5 mm qui prépare la peau de la barbe et du cuir chevelu.',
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
    variants: [{ id: '05mm', label: '0,5 mm', price: 14.9 }],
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
  {
    slug: 'tondeuse-barbe',
    name: 'Tondeuse à Barbe',
    kicker: 'Précision & contours',
    category: 'accessoires',
    short: 'La tondeuse sans fil pour tailler, dégrader et dessiner les contours de la barbe.',
    art: { kind: 'trimmer', glow: '#d4a537' },
    seoTitle: 'Tondeuse à barbe sans fil de précision',
    seoDescription:
      'Tondeuse à Barbe Dubai Elixir : sans fil, lames de précision et sabots réglables pour tailler la barbe et tracer des contours nets. Rechargeable par USB.',
    intro:
      'Une barbe qui pousse a besoin d’être entretenue pour paraître dense. Cette tondeuse sans fil taille à la longueur voulue, dégrade les joues et trace des contours nets au niveau du cou et des pommettes. Noire et dorée, elle a sa place à côté de vos élixirs.',
    benefits: [
      { title: 'Contours nets', text: 'Une lame fine pour dessiner la ligne des joues et du cou au millimètre.' },
      { title: 'Longueur réglable', text: 'Plusieurs sabots pour passer de la barbe de trois jours à la barbe longue.' },
      { title: 'Sans fil', text: 'Rechargeable par USB, elle vous suit en déplacement.' },
      { title: 'Entretien simple', text: 'Tête amovible, brossette de nettoyage fournie.' },
    ],
    usage: [
      { title: 'Sur barbe sèche', text: 'Peignez la barbe dans le sens du poil avant de tailler.' },
      { title: 'Du plus long au plus court', text: 'Commencez avec un grand sabot, descendez progressivement.' },
      { title: 'Finissez par le soin', text: 'Quelques gouttes d’Élixir de Soin Parfumé apaisent la peau après la taille.' },
    ],
    specs: [
      'Sabots de coupe : 1, 2, 3, 6 et 9 mm',
      'Recharge USB, câble fourni',
      'Lames en acier inoxydable',
      'Brossette de nettoyage incluse',
    ],
    variants: [{ id: 'noir-or', label: 'Noir & or', price: 39.9 }],
    faq: [
      {
        q: 'Faut-il tailler une barbe que l’on veut faire pousser ?',
        a: 'Oui, après les quatre premières semaines. Égaliser les longueurs et nettoyer les contours donne tout de suite une impression de densité.',
      },
      {
        q: 'Comment entretenir la tondeuse ?',
        a: 'Retirez les poils avec la brossette après chaque usage et déposez une goutte d’huile sur les lames une fois par mois.',
      },
    ],
  },
  {
    slug: 'brosse-et-peigne',
    name: 'Brosse & Peigne à Barbe',
    kicker: 'Le duo coiffage',
    category: 'accessoires',
    short: 'Une brosse et un peigne en bois pour répartir l’élixir, démêler et discipliner la barbe.',
    art: { kind: 'brush', glow: '#c9914a' },
    seoTitle: 'Brosse et peigne à barbe en bois',
    seoDescription:
      'Brosse & Peigne à Barbe Dubai Elixir : le duo en bois pour répartir l’huile, démêler sans casser et discipliner la barbe au quotidien.',
    intro:
      'L’huile fait le soin, la brosse fait le reste. Quelques passages répartissent l’élixir de la racine aux pointes, couchent les poils rebelles et donnent du volume à la barbe. Le peigne en bois démêle les barbes longues sans électricité statique.',
    benefits: [
      { title: 'Répartit l’élixir', text: 'Chaque poil reçoit sa part d’huile, jusqu’aux pointes.' },
      { title: 'Discipline', text: 'Brossée chaque jour, la barbe prend le pli et paraît plus dense.' },
      { title: 'Sans statique', text: 'Le bois démêle en douceur, là où le plastique électrise et casse.' },
      { title: 'Format poche', text: 'Le peigne tient dans une poche pour une retouche en journée.' },
    ],
    usage: [
      { title: 'Après l’élixir', text: 'Appliquez l’huile à la main, puis brossez pour la répartir.' },
      { title: 'Dans le sens du poil', text: 'Du haut vers le bas, des joues vers le menton.' },
      { title: 'Démêlez au peigne', text: 'Sur barbe longue, en commençant par les pointes.' },
    ],
    specs: ['1 brosse en bois', '1 peigne en bois à double denture', 'Nettoyage à sec, ne pas tremper'],
    variants: [{ id: 'duo', label: 'Brosse + peigne', price: 12.9 }],
    faq: [
      {
        q: 'Brosse ou peigne : lequel utiliser ?',
        a: 'La brosse pour les barbes courtes à moyennes et pour répartir l’huile. Le peigne pour démêler et coiffer les barbes longues.',
      },
      {
        q: 'Peut-on les utiliser sur les cheveux ?',
        a: 'Le peigne convient très bien aux cheveux courts. La brosse est pensée pour la barbe.',
      },
    ],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)!;
export const productImage = (p: Product) => p.image ?? `/visuels/${p.slug}.svg`;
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
    a: 'Les commandes sont expédiées sous 24 h et livrées en 2 à 4 jours ouvrés en France métropolitaine. La livraison est offerte dès 45 € d’achat.',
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
