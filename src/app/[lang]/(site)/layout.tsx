import { SiteHeader } from "@/components/site-header";

/** Regular site pages: header + content. (Lessons use the full-screen "(play)" group.) */
export default function SiteLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
