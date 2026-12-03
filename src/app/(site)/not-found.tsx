import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-28 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-3 text-5xl">This page is off the menu</h1>
      <p className="mt-4 text-stone">The page you were looking for doesn&apos;t exist or has moved.</p>
      <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn-dark">Home</Link><Link href="/editions" className="btn-outline">Past editions</Link></div>
    </div>
  );
}
