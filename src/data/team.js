import ameth from "@/assets/team/ameth.webp";
import assane from "@/assets/team/assane.webp";
import assaneGroup from "@/assets/team/assane-group.webp";
import birane from "@/assets/team/birane.webp";
import henri from "@/assets/team/henri.webp";
import ibnoul from "@/assets/team/ibnoul.webp";
import ousseynou from "@/assets/team/ousseynou.webp";
import sadikh from "@/assets/team/sadikh.webp";
import sidy from "@/assets/team/sidy.webp";

/*
 * `frame` locates the head inside each cut-out photo so that every portrait
 * can be scaled to the same head size, whatever the original framing:
 *   ratio = width / height, cx = head centre (0-1 of the width),
 *   top / chin = top of the hair and chin (0-1 of the height).
 * `quote`, `strengths`, `linkedin`, `github` and `email` are optional: what is missing is not shown.
 * A photo that keeps its background has `cut: false`, and its cut-out for the group pictures in `group`.
 */
export const team = [
  {
    id: "ameth",
    name: "Ameth BA",
    role: "Architecte logiciel",
    image: ameth,
    frame: { ratio: 472 / 529, cx: 0.49, top: 0.43, chin: 0.75 },
    quote:
      "SenDev Vision est bien plus qu'une entreprise. C'est une aventure collective née à l'école, où nous avons grandi et collaboré. Aujourd'hui, cette confiance commune est la force technique qui soutient chaque ligne de notre code.",
    strengths: ["Esprit d'équipe", "Communication"],
    linkedin: "https://www.linkedin.com/in/ameth-ba-2920b3253/",
    github: "https://github.com/Bameth",
    email: "amethba8826@gmail.com",
  },
  {
    id: "sadikh",
    name: "Seydina Aboubacar Sadikh Bathily",
    role: "AI Engineer | Développeur",
    image: sadikh,
    frame: { ratio: 563 / 647, cx: 0.503, top: 0.003, chin: 0.472 },
    quote:
      "J'ai su développer une forte capacité à travailler en équipe et à faire avancer les projets dans une dynamique collaborative. SenDev Vision est le fruit de cette passion partagée, et je suis convaincu que nous irons loin avec ce groupe.",
    strengths: ["Esprit d'équipe", "Rigueur", "Adaptabilité"],
    linkedin: "https://www.linkedin.com/in/aboubacar-sadikh-bathily/",
    github: "https://github.com/Bouba6/",
    email: "seydinaaboubacarsadikhbathily@gmail.com",
  },
  {
    id: "ibnoul",
    name: "Cheikh Ibnoul Arabi LY",
    role: "Développeur full-stack",
    image: ibnoul,
    frame: { ratio: 433 / 577, cx: 0.477, top: 0.233, chin: 0.527 },
    quote: "Petit à petit, nous tendons à rendre meilleur le monde de par nos solutions digitales.",
    strengths: ["Esprit de dépassement", "Esprit d'équipe"],
    linkedin: "https://www.linkedin.com/in/cheikh-ibnoul-arabi-ly-b1444025b",
    github: "https://github.com/CheikhLy",
    email: "lyibnoul2@gmail.com",
  },
  {
    id: "assane",
    name: "Assane Ndiaye",
    role: "ML Engineer",
    image: assane,
    frame: { ratio: 896 / 1113, cx: 0.508, top: 0.12, chin: 0.775 },
    cut: false,
    group: { image: assaneGroup, frame: { ratio: 717 / 1473, cx: 0.508, top: 0.077, chin: 0.479 } },
    quote:
      "SenDev Vision, c'est l'histoire de développeurs réunis dès l'école autour d'une idée simple : faire de la technologie un moteur de confiance et de performance, avec une précision sans compromis.",
    strengths: ["Esprit d'équipe", "Gestion des priorités"],
    linkedin: "https://www.linkedin.com/in/assane-ndiaye-859429340/",
    github: "https://github.com/Assane818",
    email: "assanen818@gmail.com",
  },
  {
    id: "birane",
    name: "Birane Ndiaye",
    role: "Développeur full-stack",
    image: birane,
    frame: { ratio: 1, cx: 0.485, top: 0.024, chin: 0.607 },
    quote:
      "Je suis un développeur full-stack, capable de transformer des idées complexes en applications fiables et bien conçues, en alliant rigueur technique, vision produit et sens de la collaboration.",
    strengths: ["Sang-froid", "Communication"],
    linkedin: "https://www.linkedin.com/in/birane-ndiaye-377765253/",
    github: "https://github.com/Fairyghost007",
    email: "biranenini6762@gmail.com",
  },
  {
    id: "ousseynou",
    name: "Ousseynou Ndiaye",
    role: "Développeur logiciel | Data & IA",
    image: ousseynou,
    frame: { ratio: 890 / 1008, cx: 0.481, top: 0.199, chin: 0.716 },
    quote:
      "La technologie n'est qu'un levier. Le pouvoir de façonner le monde a toujours résidé, et résidera toujours, dans la bonté et l'ingéniosité de ceux qui s'en saisissent. Je suis ambitieux et déterminé à apporter des solutions innovantes et efficaces pour répondre aux besoins de nos clients.",
    strengths: ["Esprit d'équipe", "Capacité d'adaptation"],
    linkedin: "https://www.linkedin.com/in/ousseynou-ndiaye-0aa429340/",
    github: "https://github.com/Ouzeon007",
    email: "nousseynou20@gmail.com",
  },
  {
    id: "sidy",
    name: "Sidy Mohamed Saizonou",
    role: "Full-stack et designer graphique",
    image: sidy,
    frame: { ratio: 655 / 965, cx: 0.432, top: 0.002, chin: 0.355 },
    quote:
      "Je ne travaille pas pour briller, mais pour construire. Je veux que ce que je crée soit utile. Chaque détail compte.",
    strengths: ["Esprit d'équipe", "Curiosité", "Rigueur"],
    linkedin: "https://www.linkedin.com/in/sidy-mohamed-saizonou",
    github: "https://github.com/sidymohamed12",
    email: "mohamedsaizonou86@gmail.com",
  },
  {
    id: "henri",
    name: "Henri Pierre Bassene",
    role: "IT Manager",
    image: henri,
    frame: { ratio: 720 / 1030, cx: 0.524, top: 0.011, chin: 0.323 },
    quote:
      "Un bon projet repose autant sur l'organisation que sur la technique. Mon rôle est de garder le cap : des priorités claires, des systèmes fiables et une équipe qui avance dans la même direction, pour que chaque client sache où en est son projet.",
  },
];
