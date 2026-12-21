import type { InfoPage } from "@/i18n/pages";

export default function InfoArticle({ page, children }: { page: InfoPage; children?: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <p className="mt-3 text-lg leading-8 text-mute">{page.intro}</p>
      {page.sections.map((s) => (
        <section key={s.h} className="mt-8">
          <h2 className="text-xl font-bold">{s.h}</h2>
          {s.p.length > 1 ? (
            <ul className="mt-3 list-disc space-y-2 ps-5 leading-7 marker:text-primary">
              {s.p.map((x) => <li key={x}>{x}</li>)}
            </ul>
          ) : (
            <p className="mt-3 leading-7">{s.p[0]}</p>
          )}
        </section>
      ))}
      {children}
    </article>
  );
}
