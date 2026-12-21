import { PageIntro } from "./PageIntro";

export function LegalPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <>
      <PageIntro eyebrow="Legal" title={title} />
      <div className="dl-page narrow">
        <p className="dl-note" style={{ marginTop: 8 }}>Placeholder text for the preview. Replace with language reviewed by counsel before launch.</p>
        <div className="dl-prose">
          {sections.map(([h, b]) => (
            <section key={h}>
              <h2>{h}</h2>
              <p>{b}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
