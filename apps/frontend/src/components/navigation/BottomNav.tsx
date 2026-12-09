import React from "react";
import { usePathname } from "next/navigation";
import { navLinks } from "../../../pageLinks";
import Link from "next/link";
import { isActiveLink } from "@/lib/activeLink";

const BottomNav = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-white px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-5 gap-1">
        {navLinks.map((link, idx) => {
          const active = isActiveLink(pathname, link.path, true);
          return (
            <Link href={link.path} key={idx} className="min-w-0">
              <div
                className={`flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 ${active ? "bg-light-green-10 text-light-green" : "text-text-grey"}`}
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
