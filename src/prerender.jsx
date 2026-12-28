import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import { LanguageContext } from "@/lib/language";
import { ThemeContext, themeById } from "@/lib/theme";

const language = { language: "fr", setLanguage() {}, t: (french) => french };
const theme = { theme: themeById("clair"), animated: false };

/** A page as React draws it, in French and outside any celebration. Used by server/sitePages.js at build time. */
export const render = (path) =>
  renderToStaticMarkup(
    <LanguageContext.Provider value={language}>
      <ThemeContext.Provider value={theme}>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </ThemeContext.Provider>
    </LanguageContext.Provider>
  );
