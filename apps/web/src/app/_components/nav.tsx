"use client";

import { BookOpenIcon, CoffeeIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { StateIcon } from "@/components/ui/state-icon";
import { isCurrent } from "./is-current";
import { pillMotion } from "./pill-motion";

const menus = [
  { href: "/study", label: "공부", icon: BookOpenIcon },
  { href: "/daily", label: "일상", icon: CoffeeIcon },
];

const styles = {
  // --step: 접힌 메뉴 하나의 폭 + 간격 (38 + 0, 넓은 화면은 42 + 4)
  nav: "relative [--step:38px] sm:[--step:46px]",
  list: "flex items-center sm:gap-1",
  link: "group relative flex h-10 items-center rounded-full px-2 font-medium transition-colors duration-300 sm:px-2.5",
  current: "text-foreground",
  other: "text-muted-foreground hover:text-foreground",
  icon: "size-5.5",
  // 0fr에서 1fr로 바꾸면 글자 폭을 몰라도 펼쳐짐
  label:
    "grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-600 ease-soft motion-reduce:transition-none",
  labelOpen: "sm:grid-cols-[1fr] sm:opacity-100",
  labelText: "overflow-hidden indent-1.5 whitespace-nowrap",
  tooltip:
    "pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded-md bg-primary px-2 py-1 text-xs whitespace-nowrap text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
  pill: "absolute inset-y-0 rounded-full bg-muted ease-soft motion-reduce:transition-none",
};

// 가는 쪽 끝이 먼저(450ms), 반대쪽 끝이 늦게(700ms) 도착해서 늘어났다 줄어듦
const motions = {
  right: "transition-[right,left] [transition-duration:450ms,700ms]",
  left: "transition-[left,right] [transition-duration:450ms,700ms]",
  fade: "transition-opacity duration-300",
};

export function Nav() {
  const pathname = usePathname();
  const index = menus.findIndex(({ href }) => isCurrent(pathname, href));

  // 방향을 알려면 직전 메뉴가 필요해서 렌더링 중에 기억해 둠
  const [move, setMove] = useState({ from: index, to: index });
  if (move.to !== index) setMove({ from: move.to, to: index });

  // 선택이 사라질 때는 마지막 자리에서 흐려짐
  const position = index === -1 ? move.from : index;

  return (
    <nav aria-label="주 메뉴" className={styles.nav}>
      <span
        aria-hidden
        className={`${styles.pill} ${motions[pillMotion(move.from, move.to)]} ${index === -1 ? "opacity-0" : ""}`}
        style={{
          left: `calc(${position} * var(--step))`,
          right: `calc(${menus.length - 1 - position} * var(--step))`,
        }}
      />
      <ul className={styles.list}>
        {menus.map(({ href, label, icon }) => {
          const current = isCurrent(pathname, href);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current}
                className={`${styles.link} ${current ? styles.current : styles.other}`}
              >
                <StateIcon
                  icon={icon}
                  active={current}
                  className={styles.icon}
                />
                <span
                  className={`${styles.label} ${current ? styles.labelOpen : ""}`}
                >
                  <span className={styles.labelText}>{label}</span>
                </span>
                {!current && (
                  <span aria-hidden className={styles.tooltip}>
                    {label}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
