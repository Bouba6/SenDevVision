export const studioSlides = ["Stratégie", "Développement", "Partenariat"];

/* weeks: [minimum, maximum] */
export const projectPhases = [
  {
    title: "Planification",
    description: "Analyse des besoins, périmètre et objectifs du projet.",
    duration: "1 à 2 semaines",
    weeks: [1, 2],
  },
  {
    title: "Conception",
    description: "Design UI/UX et architecture pour une expérience utilisateur optimale.",
    duration: "2 à 3 semaines",
    weeks: [2, 3],
  },
  {
    title: "Développement",
    description: "Développement full-stack avec des technologies modernes et les meilleures pratiques.",
    duration: "4 à 8 semaines",
    weeks: [4, 8],
  },
  {
    title: "Tests",
    description: "Tests complets et assurance qualité avant la mise en ligne.",
    duration: "1 à 2 semaines",
    weeks: [1, 2],
  },
  {
    title: "Lancement",
    description: "Déploiement et mise en ligne, avec un support et un suivi continus.",
    duration: "1 semaine",
    weeks: [1, 1],
  },
];

/* Shown without client names or links. */
export const projects = [
  {
    id: "stock",
    title: "Gestion de stock",
    text: "Pour les commerces et les distributeurs. Nous y avons intégré un modèle de prévision, qui estime les ventes à venir à partir des ventes passées.",
    points: ["Quand commander, et en quelle quantité", "Alertes avant une rupture ou une péremption", "Plusieurs points de vente"],
    alt: "Page des prévisions : ventes prévues, ruptures à venir et quantités à commander",
  },
  {
    id: "credit",
    title: "Ventes à crédit et paiements",
    text: "Pour les entreprises qui vendent à crédit\u00a0: qui doit combien, depuis quand, et qui relancer aujourd'hui.",
    points: ["Relances par WhatsApp ou par téléphone", "Rapports de ventes et de caisse", "Un accès pour chaque employé"],
    alt: "Tableau de bord des ventes à crédit : montant à récupérer, retards et encaissements sur six mois",
  },
];

/* What is shown for a service, by service id: a real screen, or `nodes` for the cloud diagram. A service without a line here is presented in words. */
export const serviceScreens = {
  "dev-web": {
    screen: "site",
    alt: "Page « À propos » du site de SenDev Vision, avec la photo de l'équipe",
    caption: "Notre propre site, conçu et développé par l'équipe.",
  },
  branding: {
    screen: "credit",
    alt: "Tableau de bord des ventes à crédit : montant à récupérer, retards et encaissements sur six mois",
    caption: "Ventes à crédit, un logiciel que nous avons créé. Données fictives.",
  },
  "data-ia": {
    screen: "stock",
    alt: "Page des prévisions : ventes prévues, ruptures à venir et quantités à commander",
    caption: "Le modèle de prévision de notre logiciel de gestion de stock. Données fictives.",
  },
  cloud: {
    nodes: [
      { label: "Mise en ligne", text: "Votre site ou votre application est hébergé dans le cloud, à votre adresse." },
      { label: "Modèles d'IA", text: "Le modèle est mis en ligne lui aussi, et votre site ou votre application peut l'interroger." },
      { label: "Mises à jour", text: "Chaque nouvelle version est testée, puis mise en ligne automatiquement." },
      { label: "Surveillance", text: "Nous suivons le bon fonctionnement et sauvegardons vos données." },
    ],
  },
};

/* The apps to try, in the order of src/demos/index.js. `name` is the made-up brand of the app. */
export const demos = [
  {
    title: "Logiciel de gestion",
    name: "Grenier",
    text: "Le logiciel d'un grossiste de Dakar. Vendez dix sacs de riz : le stock baisse, la caisse monte. Puis suivez les camions sur la carte et relancez un client en retard.",
  },
  {
    title: "Rendez-vous en ligne",
    name: "Monrang",
    text: "Un service par abonnement pour les cabinets médicaux. Déplacez un rendez-vous à la souris, ouvrez un dossier, répondez à un patient, ou réservez vous-même sur la page du cabinet.",
  },
  {
    title: "Application mobile",
    name: "Bol Bi",
    text: "Une application de livraison de plats. Choisissez un thiéboudienne ou un yassa, payez avec Wave ou Orange Money et suivez la moto jusqu'à votre porte.",
  },
  {
    title: "Site web",
    name: "Le Ponton",
    text: "Le site d'un lodge du Sine Saloum. Visitez les cases, regardez les nuits encore libres et réservez votre séjour en trois étapes.",
  },
];

export const addedValues = [
  { title: "Innovation", text: "Créativité sans limites pour repousser les frontières." },
  { title: "Excellence", text: "Qualité irréprochable dans chaque détail." },
  { title: "Collaboration", text: "Force collective pour des résultats exceptionnels." },
  { title: "Durabilité", text: "Impact positif pour construire l'avenir." },
  { title: "Adaptation", text: "Flexibilité pour évoluer avec les défis." },
];

export const methodSteps = [
  {
    title: "Analyse des besoins",
    description: "Évaluation approfondie de vos exigences et objectifs business.",
    details: ["Audit technique", "Définition du scope", "Identification des risques"],
  },
  {
    title: "Conception et design",
    description: "Architecture de la solution et prototypage.",
    details: ["Wireframing", "Prototypage", "Architecture système"],
  },
  {
    title: "Développement",
    description: "Implémentation avec les meilleures pratiques et technologies.",
    details: ["Code de qualité", "Tests automatisés", "Intégration continue"],
  },
  {
    title: "Déploiement",
    description: "Mise en production sécurisée et formation des équipes.",
    details: ["Déploiement", "Formation", "Support continu"],
  },
];

export const technologies = [
  {
    title: "Frontend",
    description: "Interfaces modernes, animées et ultra-réactives.",
    techs: ["React", "TypeScript", "JavaScript", "Angular", "Tailwind CSS", "Framer Motion"],
  },
  {
    title: "Backend",
    description: "APIs robustes et architectures microservices.",
    techs: ["Spring Boot", "C#", "Java", "PostgreSQL", "MongoDB", "APIs RESTful"],
  },
  {
    title: "Mobile",
    description: "Applications natives cross-platform performantes.",
    techs: ["Dart", "Flutter", "iOS", "Android", "GetX"],
  },
  {
    title: "Data et IA",
    description: "Création de modèles, analyse de données et assistants.",
    techs: ["Python", "Pandas", "scikit-learn", "TensorFlow", "Jupyter"],
  },
  {
    title: "Cloud et DevOps",
    description: "Infrastructure as Code et déploiement continu.",
    techs: ["AWS", "Docker", "Kubernetes", "Firebase", "Vercel", "CI/CD"],
  },
  {
    title: "Sécurité",
    description: "Authentification forte et protection des données.",
    techs: ["Auth0", "JWT", "OAuth 2.0", "Chiffrement"],
  },
];

export const vision = {
  statement:
    "Devenir le partenaire technologique de référence au Sénégal et en Afrique, en créant des solutions digitales innovantes qui transforment les entreprises et améliorent la vie des utilisateurs.",
  text: "Nous aspirons à être reconnus pour notre excellence technique et notre impact positif sur l'écosystème numérique africain.",
};

export const aboutTabs = [
  {
    id: "histoire",
    label: "Notre histoire",
    text: "SenDev Vision est une aventure collective née à l'école, où nous avons appris, grandi et collaboré. Cette confiance commune est aujourd'hui la force technique qui soutient chacun de nos projets.",
  },
  {
    id: "mission",
    label: "Notre mission",
    text: "Accompagner les entreprises dans leur transformation digitale en développant des solutions web et mobiles sur mesure. Nous nous engageons à livrer des produits de haute qualité qui répondent aux besoins spécifiques de nos clients, tout en respectant les délais et les budgets convenus.",
  },
  {
    id: "values",
    label: "Nos valeurs",
    values: [
      { title: "Innovation", text: "Nous repoussons constamment les limites de la technologie pour créer des solutions révolutionnaires." },
      { title: "Passion", text: "Chaque ligne de code est écrite avec passion et dévouement pour créer des expériences exceptionnelles." },
      { title: "Excellence", text: "Nous visons la perfection dans chaque détail, de la conception à la livraison finale." },
      { title: "Impact", text: "Nous créons des solutions qui transforment positivement les entreprises et leurs utilisateurs." },
    ],
  },
];

/* Answers only restate what the site already says elsewhere. */
export const faq = [
  {
    title: "Combien de temps prend un projet\u00a0?",
    content: "Comptez de 9 à 16 semaines de la planification au lancement, selon l'ampleur du projet. Le développement en occupe la plus grande part, de 4 à 8 semaines.",
  },
  {
    title: "Travaillez-vous avec des clients hors de Dakar\u00a0?",
    content: "Oui. Notre équipe est basée à Dakar et disponible à distance.",
  },
  {
    title: "Quand aurai-je une réponse\u00a0?",
    content: "Nous répondons aux e-mails sous 24h. Par téléphone, nous sommes joignables tous les jours.",
  },
  {
    title: "Que se passe-t-il après la mise en ligne\u00a0?",
    content: "Le lancement comprend le déploiement, la formation de vos équipes et un support continu.",
  },
];
