"use client";
import { trackPixelCustom } from "@/lib/pixel";
export default function WhatsAppButton({ href, className, source, children }: {
  href: string; className?: string; source?: string; children: React.ReactNode;
}) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={className}
    onClick={() => trackPixelCustom("WhatsAppClick", source ? { source } : undefined)}>{children}</a>;
}
