import type { Metadata } from "next";
import { Booking } from "@/components/Booking";
import { site } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: `${site.name} (demo)`,
  url: site.url,
  description: site.description,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  creator: { "@type": "Organization", name: "HeadScratch", url: "https://headscratch.vercel.app" },
};

export default function Home() {
  const { book, how } = site;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto max-w-5xl px-4 pt-4 pb-16 sm:px-8 sm:pt-8 sm:pb-20">
        <h1 className="max-w-[16ch] font-fat text-[2.6rem] leading-[1.02] text-balance sm:text-6xl">{book.heading}</h1>
        <p className="mt-4 max-w-[62ch] text-lg text-pretty">{book.text}</p>
        <p className="mt-2 max-w-[62ch] text-soft text-pretty">{book.demo}</p>
        <Booking />
      </div>
      <div className="cane" />
      <section className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-8 sm:py-20">
          <h2 className="max-w-[18ch] font-fat text-4xl leading-tight text-balance sm:text-5xl">{how.heading}</h2>
          <dl className="mt-8 grid gap-x-14 gap-y-8 md:grid-cols-2">
            {how.points.map((p) => (
              <div key={p.title}>
                <dt className="text-xl font-semibold">{p.title}</dt>
                <dd className="mt-1 max-w-[52ch] text-pretty">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
