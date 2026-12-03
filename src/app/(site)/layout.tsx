import { Suspense } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RegBanner } from "@/components/site/RegBanner";

function Loading() {
  return <div className="flex min-h-[50vh] items-center justify-center"><span className="h-px w-16 animate-pulse bg-gold" /></div>;
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <RegBanner />
      <Header />
      <main id="main"><Suspense fallback={<Loading />}>{children}</Suspense></main>
      <Footer />
    </>
  );
}
