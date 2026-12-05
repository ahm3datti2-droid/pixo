import type { Metadata } from "next";

// Canonical + Open Graph URL for one page. Paths are relative — the root
// layout's metadataBase resolves them to the live www domain.
// Spread into a page's metadata: { ...pageSeo("/works"), title, ... }
// Pages that already define their own openGraph must add `url` inside it
// instead (a second openGraph key would overwrite the first).
export function pageSeo(path: string): Pick<Metadata, "alternates" | "openGraph"> {
  return { alternates: { canonical: path }, openGraph: { url: path } };
}
