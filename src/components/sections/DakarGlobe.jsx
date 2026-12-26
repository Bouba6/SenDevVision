import { lazy, Suspense } from "react";
import { contact } from "@/data/site";

const Globe = lazy(() => import("@/components/effects/Globe").then(({ Globe }) => ({ default: Globe })));

const dakar = { name: "Dakar", lat: 14.69, lng: -17.44 };
/* Decorative directions, not offices or clients: they stay unnamed. */
const routes = [
  { lat: 48.86, lng: 2.35 },
  { lat: 45.5, lng: -73.57 },
  { lat: -23.55, lng: -46.63 },
  { lat: -1.29, lng: 36.82 },
];

export function DakarGlobe() {
  return (
    <figure className="mx-auto w-full max-w-[34rem]">
      <div className="aspect-square">
        <Suspense fallback={null}>
          <Globe label="Globe terrestre centré sur Dakar" home={dakar} routes={routes} focus={dakar} />
        </Suspense>
      </div>
      <figcaption className="mt-5 text-center text-[0.9375rem] text-slate">
        {contact.city}. {contact.cityNote}.
      </figcaption>
    </figure>
  );
}
