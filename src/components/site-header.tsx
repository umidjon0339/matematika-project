import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/server";
import { LogoMark } from "./logo-mark";
import { LocaleSwitcher } from "./locale-switcher";
import { A11yMenu } from "./a11y-menu";

export async function SiteHeader() {
  const [t, locale] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-6">
        <Link
          href={`/${locale}`}
          aria-label={`${t.site.name} — ${t.nav.home}`}
          className="group flex min-w-0 items-center gap-3"
        >
          <LogoMark />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[15px] font-semibold tracking-tight">
              {t.site.name}
            </span>
            <span className="hidden truncate text-xs text-ink-3 sm:block">
              {t.site.tagline}
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <A11yMenu labels={t.a11y} />
          <LocaleSwitcher current={locale} label={t.nav.language} />
        </div>
      </div>
    </header>
  );
}
