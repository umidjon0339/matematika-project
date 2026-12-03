import { levels } from "@/content/education";
import { getDictionary, getLocale } from "@/i18n/server";
import { ArtCard } from "@/components/art-card";
import { levelArt } from "@/components/artwork";

export default async function HomePage() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    // Fill the space under the header and centre the cards vertically,
    // so they never sit against the bottom edge.
    <section className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center sm:min-h-[calc(100dvh-4.5rem)]">
      <div aria-hidden="true" className="bg-graph pointer-events-none absolute inset-0 -z-10" />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-16">
        <h1 className="sr-only">{t.home.choose}</h1>
        <ul className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {levels.map((level, i) => (
            <li key={level}>
              <ArtCard
                art={levelArt[level]}
                index={i}
                href={`/${locale}/${level}`}
                title={t.levels[level].title}
                meta={t.levels[level].meta}
                description={t.levels[level].description}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
