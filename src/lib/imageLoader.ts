// next/image loader for static hosting: serve files as-is, prefixed with the GitHub Pages base path.
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (/^(data:|https?:)/.test(src)) return src;
  return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${src}?w=${width}`;
}
