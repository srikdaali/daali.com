import { PageIntro } from "./PageIntro";

export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageIntro eyebrow="Legal" title={title} />
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className="mb-8 rounded-xl border border-marigold bg-marigold-soft px-4 py-3 text-sm">
          Placeholder text for the preview. Replace with language reviewed by counsel before launch.
        </p>
        <div className="prose-daali">
          {sections.map(([h, b]) => (
            <section key={h}><h2>{h}</h2><p>{b}</p></section>
          ))}
        </div>
      </div>
    </>
  );
}
