"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const styles = {
  logo: "relative justify-self-start text-2xl font-bold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:origin-right after:bg-foreground after:transition-transform after:duration-600 after:ease-soft motion-reduce:after:transition-none",
  hidden: "after:scale-x-0",
};

export function Logo() {
  const home = usePathname() === "/";

  return (
    <Link
      href="/"
      aria-current={home ? "page" : undefined}
      className={`${styles.logo} ${home ? "" : styles.hidden}`}
    >
      smnm
    </Link>
  );
}
