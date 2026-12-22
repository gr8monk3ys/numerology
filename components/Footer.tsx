import Link from "next/link";
import { Wordmark } from "@/components/Navbar";

const COLUMNS = [
  {
    heading: "Calculators",
    links: [
      { href: "/reading", label: "Full reading" },
      { href: "/compatibility", label: "Compatibility" },
      { href: "/forecast", label: "Personal year forecast" },
      { href: "/angel-numbers", label: "Angel numbers" },
    ],
  },
  {
    heading: "Reference",
    links: [
      { href: "/numbers", label: "Number meanings" },
      { href: "/about", label: "How it works" },
      { href: "/about#master-numbers", label: "Master numbers" },
      { href: "/about#systems", label: "Pythagorean vs Chaldean" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-32 bg-night-950 lg:mt-48">
      <div className="container-page grid gap-x-14 gap-y-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-bone-300">
            An esoteric numerology suite. Pythagorean and Chaldean charts,
            cycles and correspondences, computed entirely in your browser.
          </p>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <h2 className="font-sans text-lg font-semibold leading-snug">{col.heading}</h2>
            <ul className="mt-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block py-1 text-bone-200 transition-colors hover:text-gold-200">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="font-sans text-lg font-semibold leading-snug">The fine print</h2>
          <p className="mt-3 text-bone-300">
            Numerology is offered for reflection, inspiration and entertainment.
            Trust your own intuition above all.
          </p>
        </div>
      </div>

      <div className="container-page flex flex-col gap-2 pb-10 text-base text-bone-300 lg:flex-row lg:items-center lg:justify-between">
        <span>© {new Date().getFullYear()} Numen</span>
        <span>Every calculation runs on your device. Your name and birth date are never sent.</span>
        <a href="https://lscaturchio.xyz" className="transition-colors hover:text-gold-200">
          Built by Lorenzo Scaturchio
        </a>
      </div>
    </footer>
  );
}
