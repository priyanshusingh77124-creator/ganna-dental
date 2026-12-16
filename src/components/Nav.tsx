"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/data/site";

export function Nav() {
  const path = usePathname();
  return (
    <nav className="flex gap-6">
      {site.nav.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={path === item.href ? "page" : undefined}
          className="py-2 font-semibold underline-offset-8 hover:underline aria-[current]:underline aria-[current]:decoration-[3px]"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
