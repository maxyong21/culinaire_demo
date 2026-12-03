/** Prefix a public/ asset path with the deploy base path (for plain <img>, CSS, downloads). */
export const asset = (p: string | null | undefined) => (!p ? "" : /^(data:|https?:)/.test(p) ? p : `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${p}`);
