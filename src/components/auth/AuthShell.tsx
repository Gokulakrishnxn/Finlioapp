import Link from "next/link";
import type { ReactNode } from "react";
import Logo from "@/components/Logo";

type Props = {
  children: ReactNode;
  /** Top-right prompt, e.g. "Already have an account?" with its link. */
  switchText: string;
  switchLabel: string;
  switchHref: string;
  /** Right-hand brand panel content. */
  panel: { eyebrow: string; title: string; chips: string[]; quote: { text: string; who: string } };
};

const CHECK = "M5 12.5 10 17l9-10";

/** Two-column auth page: form on the left, brand panel on the right (hidden on small screens). */
export default function AuthShell({ children, switchText, switchLabel, switchHref, panel }: Props) {
  return (
    <div className="flex min-h-screen flex-1">
      <div className="flex min-w-0 flex-1 flex-col px-5 md:px-[60px]">
        <header className="flex h-[72px] items-center justify-between gap-4">
          <Logo />
          <p className="text-[14px] text-muted">
            <span className="hidden sm:inline">{switchText} </span>
            <Link href={switchHref} className="font-medium text-black underline-offset-4 hover:underline">
              {switchLabel}
            </Link>
          </p>
        </header>

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="animate-fade-up w-full max-w-[420px]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 py-6 text-[13px] text-subtle">
          <span>© 2026 Finlio</span>
          <span className="flex gap-5">
            <Link href="/#privacy" className="hover:text-black">
              Privacy
            </Link>
            <Link href="/#terms" className="hover:text-black">
              Terms
            </Link>
            <Link href="/#contact" className="hover:text-black">
              Help
            </Link>
          </span>
        </footer>
      </div>

      <aside className="sticky top-3 m-3 hidden h-[calc(100vh-24px)] w-[44%] self-start max-w-[720px] overflow-hidden rounded-2xl bg-[#3b281d] text-white lg:block">
        <div aria-hidden="true" className="animate-drift absolute -left-[20%] -top-[20%] h-[70%] w-[80%] rounded-full bg-[#9a7a60] opacity-70 blur-3xl" />
        <div aria-hidden="true" className="animate-drift absolute -bottom-[25%] -right-[15%] h-[70%] w-[75%] rounded-full bg-[#d9622b] opacity-40 blur-3xl [animation-delay:-7s]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div>
            <h3 className="t-eyebrow text-white/70">{panel.eyebrow}</h3>
            <p className="mt-4 max-w-[460px] text-[44px] leading-[1.05] tracking-[-1.3px]">{panel.title}</p>
          </div>

          <div className="flex flex-col items-start gap-[11px]">
            {panel.chips.map((c, i) => (
              <div
                key={c}
                className="glass-chip flex items-center gap-3"
                style={{ animation: "chip-in 650ms cubic-bezier(0.2, 0.75, 0.25, 1) both", animationDelay: `${400 + i * 600}ms` }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                  <path d={CHECK} stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[16px]">{c}</span>
              </div>
            ))}
          </div>

          <figure className="max-w-[460px] border-t border-white/20 pt-6">
            <blockquote className="text-[17px] leading-[1.45] text-white/90">“{panel.quote.text}”</blockquote>
            <figcaption className="mt-3 text-[14px] text-white/60">{panel.quote.who}</figcaption>
          </figure>
        </div>
      </aside>
    </div>
  );
}
