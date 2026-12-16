import Link from "next/link";
import { site } from "@/data/site";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-8">
      <h1 className="font-fat text-5xl">{site.notFound.heading}</h1>
      <Link href="/" className="btn btn-go mt-6">
        {site.notFound.link}
      </Link>
    </div>
  );
}
