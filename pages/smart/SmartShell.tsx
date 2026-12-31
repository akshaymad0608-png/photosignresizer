import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import MobileBottomNav from '../../components/MobileBottomNav';
import Seo from '../../seo/Seo';
import { breadcrumbSchema, faqSchema, webPageSchema } from '../../seo/schema';
import { SMART_TOOLS, type SmartTool } from '../../data/smartTools';

// Built once per page: Seo re-runs its effect whenever this array changes.
const SCHEMA = new Map(
  SMART_TOOLS.map(t => [
    t.id,
    [
      webPageSchema({ title: t.title, description: t.description, path: t.path }),
      breadcrumbSchema([{ name: 'Home', path: '/' }, { name: t.name, path: t.path }]),
      faqSchema(t.faq),
    ],
  ]),
);

/** Frame shared by the form helper pages: head tags, intro, tool, then help. */
export default function SmartShell({ tool, children }: { tool: SmartTool; children: React.ReactNode }) {
  return (
    <>
      <Seo title={tool.title} description={tool.description} path={tool.path} schema={SCHEMA.get(tool.id)} />
      <div className="min-h-screen flex flex-col bg-bg">
        <Header onOpenSearch={() => {}} />
        <main id="main" className="flex-grow pt-24 pb-28 lg:pb-16">
          <div className="shell">
            <nav aria-label="Breadcrumb" className="mb-5">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-fg-muted">
                <li><Link to="/" className="hover:text-brand-600">Home</Link></li>
                <ChevronRight size={13} aria-hidden="true" />
                <li aria-current="page" className="text-fg-soft font-medium">{tool.name}</li>
              </ol>
            </nav>

            <div className="max-w-[62ch] mb-8">
              <h1 className="font-display text-[clamp(1.8rem,1.3rem+2.2vw,2.8rem)] font-extrabold tracking-tight text-fg leading-tight">
                {tool.name}
              </h1>
              <p className="mt-3 text-[16px] leading-relaxed text-fg-soft">{tool.intro}</p>
              {tool.id !== 'dates' && (
                <p className="mt-3 flex items-center gap-2 text-[13px] font-medium text-fg-soft">
                  <ShieldCheck size={15} className="text-success" /> Your files stay on this device
                </p>
              )}
            </div>

            {children}

            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              <section className="card p-6">
                <h2 className="font-display text-[20px] font-bold text-fg mb-4">How to use it</h2>
                <ol className="list-decimal pl-5 space-y-2 text-[14px] leading-relaxed text-fg-muted">
                  {tool.steps.map(s => <li key={s}>{s}</li>)}
                </ol>
                {tool.notes.map(n => (
                  <React.Fragment key={n.h}>
                    <h3 className="font-display text-[16px] font-bold text-fg mt-6 mb-1.5">{n.h}</h3>
                    <p className="text-[14px] leading-relaxed text-fg-muted">{n.p}</p>
                  </React.Fragment>
                ))}
              </section>
              <section className="card p-6">
                <h2 className="font-display text-[20px] font-bold text-fg mb-4">Common questions</h2>
                <dl className="space-y-4 text-[14px] leading-relaxed">
                  {tool.faq.map(f => (
                    <div key={f.q}>
                      <dt className="font-semibold text-fg mb-1">{f.q}</dt>
                      <dd className="text-fg-muted">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>

            <section className="mt-10">
              <h2 className="font-display text-[18px] font-bold text-fg mb-4">More form helpers</h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {SMART_TOOLS.filter(t => t.id !== tool.id).map(t => (
                  <li key={t.id}>
                    <Link to={t.path} className="card card-lift p-4 block h-full">
                      <p className="text-[14px] font-semibold text-fg">{t.name}</p>
                      <p className="text-[12.5px] text-fg-muted mt-1 leading-snug">{t.blurb}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </main>
        <Footer lang="en" />
        <MobileBottomNav />
      </div>
    </>
  );
}
