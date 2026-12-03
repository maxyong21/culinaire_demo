import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RegBanner } from "@/components/site/RegBanner";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      {process.env.DEMO_MODE === "true" && (
        <div className="bg-gold-light/60 py-1 text-center text-[11px] font-medium text-ink">Demo environment · fictional data · no real payments are processed</div>
      )}
      <RegBanner />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
