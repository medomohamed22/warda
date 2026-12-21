import Link from "next/link";

export default function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav aria-label="breadcrumb" className="text-[13px] text-mute">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map(([label, href], i) => (
          <li key={label + i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {href ? <Link href={href} className="hover:text-ink">{label}</Link> : <span aria-current="page" className="text-ink">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
