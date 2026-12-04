import NavBar from "@/components/shared/navbar/navbar";
import Footer from "@/components/shared/footer/Footer";
import { getLegalDoc, LEGAL_UPDATED, type LegalKey } from "@/lib/legal/content";

export default function LegalPage({ doc, locale }: { doc: LegalKey; locale: string }) {
  const content = getLegalDoc(doc, locale);
  const updatedLabel = locale === "en" ? "Last updated" : "Última atualização";

  return (
    <main className="min-h-screen bg-[#030303] text-gray-100">
      <NavBar />
      <article className="mx-auto max-w-3xl space-y-8 px-4 pb-20 pt-10 sm:px-6">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {content.title}
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            {updatedLabel}: {LEGAL_UPDATED}
          </p>
          <p className="text-base leading-relaxed text-white/70">{content.intro}</p>
        </header>

        {content.sections.map((s) => (
          <section key={s.h} className="space-y-3">
            <h2 className="text-lg font-semibold text-white">{s.h}</h2>
            {s.p?.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed text-white/70">
                {para}
              </p>
            ))}
            {s.list && (
              <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/70">
                {s.list.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
      <Footer />
    </main>
  );
}
