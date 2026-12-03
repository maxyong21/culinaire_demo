import Image from "next/image";
import { Logo } from "./Logo";

/** Split-screen shell for login / registration: cinematic image left, form right. */
export function AuthShell({ image, quote, children }: { image: string; quote: string; children: React.ReactNode }) {
  return (
    <div className="grid lg:min-h-[calc(100vh-112px)] lg:grid-cols-[1fr_1.05fr]">
      <div className="tone-dark relative hidden overflow-hidden lg:block">
        <Image src={image} alt="" fill priority sizes="50vw" className="img-cine object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-deep via-charcoal-deep/40 to-charcoal-deep/10" />
        <div className="absolute inset-x-0 bottom-0 p-14">
          <Logo light />
          <p className="mt-10 max-w-md font-display text-3xl font-light leading-snug text-ivory">{quote}</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-ivory px-5 py-14 sm:px-12">
        <div className="w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
}
