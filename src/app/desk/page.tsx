import type { Metadata } from "next";
import { Desk } from "@/components/Desk";
import { site } from "@/data/site";

export const metadata: Metadata = { title: site.desk.title, description: site.desk.text, alternates: { canonical: "/desk" } };

export default function DeskPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-4 pb-16 sm:px-8 sm:pt-8 sm:pb-20">
      <h1 className="font-fat text-[2.6rem] leading-[1.02] sm:text-6xl">{site.desk.heading}</h1>
      <p className="mt-4 max-w-[62ch] text-lg text-pretty">{site.desk.text}</p>
      <Desk />
    </div>
  );
}
