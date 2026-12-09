import React from "react";
import { usePathname } from "next/navigation";
import { navLinks } from "../../../pageLinks";
import Link from "next/link";
import { isActiveLink } from "@/lib/activeLink";

const BottomNav = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 flex w-full flex-wrap items-center justify-center bg-white p-2 px-10">
      <div className="flex items-center justify-between gap-8">
        {navLinks.map((link, idx) => {
          const active = isActiveLink(pathname, link.path, true);
          return (
            <Link href={link.path} key={idx}>
              <div
                className={`flex min-w-14 flex-col items-center gap-1 rounded-lg px-2 py-1.5 ${active ? "bg-light-green-10 text-light-green" : "text-text-grey"}`}
              >
                <link.Icon
                  className="h-5 w-5"
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <p className={`text-meta ${active ? "font-semibold" : "font-normal"}`}>
                  {link.name}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
