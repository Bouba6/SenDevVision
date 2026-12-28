import * as french from "@/data/content";
import * as english from "@/data/en/content";
import { services } from "@/data/services";
import { services as englishServices } from "@/data/en/services";
import { contact, navItems } from "@/data/site";
import * as englishSite from "@/data/en/site";
import { team } from "@/data/team";
import { team as englishTeam } from "@/data/en/team";
import { useLanguage } from "./language";

const translated = (items, texts) => items.map((item) => ({ ...item, ...texts[item.id] }));

const contents = {
  fr: { ...french, contact, navItems, services, team },
  en: {
    ...english,
    contact: { ...contact, ...englishSite.contact, mapSrc: contact.mapSrc.replace("!1sfr!", "!1sen!") },
    navItems: navItems.map((item) => ({ ...item, label: englishSite.navLabels[item.to] })),
    services: translated(services, englishServices),
    team: translated(team, englishTeam),
  },
};

/* The texts of `src/data`, in the language of the visitor. */
export const useContent = () => contents[useLanguage().language];
