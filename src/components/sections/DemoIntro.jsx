import { Link, useParams } from "react-router-dom";
import { demos } from "@/demos";
import { useContent } from "@/lib/content";
import { useLanguage } from "@/lib/language";

/* What a demo is, in words: read by Google, and by a screen reader while the app loads. */
export function DemoIntro() {
  const { demoId } = useParams();
  const { t } = useLanguage();
  const texts = useContent().demos[demos.findIndex(({ id }) => id === demoId)];
  if (!texts) return null;
  return (
    <main className="sr-only">
      <h1>{`${texts.name}, ${texts.title.toLowerCase()}`}</h1>
      <p>{texts.text}</p>
      <Link to="/demos">{t("Toutes les démos", "All demos")}</Link>
    </main>
  );
}
