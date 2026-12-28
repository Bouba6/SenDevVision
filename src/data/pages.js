import { services as englishServices } from "./en/services.js";
import { services } from "./services.js";

/*
 * What Google and shared links show for each address. Read by the site and, at build time, by
 * server/sitePages.js: imports keep their extension, without the "@" alias.
 */
export const siteUrl = "https://sendevvision.com";
const brand = "SenDev Vision";

export const pages = [
  {
    path: "/",
    title: `${brand} | Sites web, applications et IA à Dakar`,
    description: "SenDev Vision conçoit des sites web, des applications mobiles, des solutions sur mesure et des modèles d'IA, déployés dans le cloud, à Dakar, Sénégal.",
    en: {
      title: `${brand} | Websites, apps and AI in Dakar`,
      description: "SenDev Vision builds websites, mobile apps, custom solutions and AI models, deployed to the cloud, in Dakar, Senegal.",
    },
  },
  {
    path: "/services",
    title: `Nos services : web, mobile, IA et cloud | ${brand}`,
    description: "Sites web, applications mobiles, solutions sur mesure, data et IA, déploiement cloud : découvrez ce que SenDev Vision peut construire pour vous, à Dakar et à distance.",
    en: {
      title: `Our services: web, mobile, AI and cloud | ${brand}`,
      description: "Websites, mobile apps, custom solutions, data and AI, cloud deployment: see what SenDev Vision can build for you, in Dakar and remotely.",
    },
  },
  ...services.map(({ id, title, description }) => ({
    path: `/service/${id}`,
    title: `${title} à Dakar | ${brand}`,
    description,
    en: { title: `${englishServices[id].title} in Dakar | ${brand}`, description: englishServices[id].description },
  })),
  {
    path: "/apropos",
    title: `L'équipe : huit développeurs à Dakar | ${brand}`,
    description: "Une aventure née à l'école : rencontrez les huit membres de SenDev Vision, diplômés en génie logiciel, à Dakar, Sénégal.",
    en: {
      title: `The team: eight developers in Dakar | ${brand}`,
      description: "An adventure born at school: meet the eight members of SenDev Vision, software engineering graduates in Dakar, Senegal.",
    },
  },
  {
    path: "/contact",
    title: `Contact : parlons de votre projet | ${brand}`,
    description: "Un site web, une application ou un projet d'IA en tête ? Écrivez à SenDev Vision, à Dakar. Réponse sous 24h.",
    en: {
      title: `Contact: let's talk about your project | ${brand}`,
      description: "Have a website, an app or an AI project in mind? Write to SenDev Vision, in Dakar. Reply within 24 hours.",
    },
  },
  {
    path: "/confidentialite",
    title: `Confidentialité | ${brand}`,
    description: "Les informations que le site de SenDev Vision utilise, pourquoi, et comment les consulter ou les faire supprimer.",
    en: {
      title: `Privacy | ${brand}`,
      description: "The information the SenDev Vision website uses, why, and how to see it or have it deleted.",
    },
  },
];

/* "/accueil" shows the same page as "/". */
export const findPage = (pathname) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  return pages.find((page) => page.path === (path === "/accueil" ? "/" : path));
};
