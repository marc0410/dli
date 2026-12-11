import Link from "next/link";
import { Icon } from "@/components/icon";

export function SiteFooter({ title }: { title: string }) {
  return <footer className="site-footer mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-6 text-sm text-muted md:px-10">
    <Link href="/" className="font-semibold tracking-[.2em] text-ink no-underline">DLI</Link>
    <span>{title}</span>
    <div className="flex items-center gap-5"><a href="/fiction#insights" className="hover:text-wine">Progression</a><a href="/fiction" className="inline-flex items-center gap-1 hover:text-wine">Explorer les espaces <Icon name="arrow-up-01" size={16} className="rotate-45"/></a></div>
  </footer>;
}
