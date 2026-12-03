import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-28 text-center">
      <p className="numeral text-[8rem] leading-none text-gold/40">404</p>
      <h1 className="title-1 mt-4">This page is off the menu</h1>
      <p className="mt-4 text-stone">The page you were looking for doesn&apos;t exist or has moved.</p>
      <div className="mt-10 flex justify-center gap-3"><Link href="/" className="btn-dark">Home</Link><Link href="/editions" className="btn-outline">Past editions</Link></div>
    </div>
  );
}
