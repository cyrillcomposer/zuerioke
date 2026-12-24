import Image from "next/image";
import { useTranslations } from "../translations";

// The files in public/clients are white logos on an identical 480x192 canvas,
// already scaled to look equally large, so they can all be rendered the same way.
const CLIENTS = [
  { file: "swica", name: "SWICA" },
  { file: "johnson-johnson", name: "Johnson & Johnson" },
  { file: "eqt", name: "EQT Partners" },
  { file: "pro-infirmis", name: "Pro Infirmis" },
  { file: "carey", name: "Carey Partners AG" },
  { file: "bethesda", name: "Bethesda Alterszentren" },
  { file: "scrona", name: "Scrona AG" },
  { file: "furrer-events", name: "Furrer Events" },
  { file: "freiruum", name: "Freiruum Zug" },
  { file: "tc-riesbach", name: "TC Riesbach" },
];

export default function ClientLogos() {
  const t = useTranslations();

  return (
    <section className="max-w-5xl mx-auto mb-20 text-center">
      <h2 className="text-sm font-semibold uppercase tracking-widest text-gray-400 mb-8">{t.home.clientsTitle}</h2>
      <ul className="flex flex-wrap justify-center items-center gap-x-4 gap-y-6 sm:gap-x-8">
        {CLIENTS.map((client) => (
          <li key={client.file} className="w-36 sm:w-40">
            <Image
              src={`/clients/${client.file}.png`}
              alt={client.name}
              width={480}
              height={192}
              sizes="(max-width: 640px) 144px, 160px"
              className="w-full h-auto opacity-60 hover:opacity-100 transition-opacity"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
