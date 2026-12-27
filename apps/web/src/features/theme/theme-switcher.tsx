"use client";

import { MonitorIcon, SunIcon, MoonIcon } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { StateIcon } from "@/components/ui/state-icon";

const options = [
  {
    value: "system",
    label: "시스템 설정",
    icon: MonitorIcon,
    color: "hover:text-foreground has-checked:text-foreground",
    position: "translate-x-0",
  },
  {
    value: "light",
    label: "라이트",
    icon: SunIcon,
    color: "hover:text-sun has-checked:text-sun",
    position: "translate-x-full",
  },
  {
    value: "dark",
    label: "다크",
    icon: MoonIcon,
    color: "hover:text-moon has-checked:text-moon",
    position: "translate-x-[200%]",
  },
];

const styles = {
  group: "relative inline-flex rounded-full border border-border p-0.5",
  indicator:
    "absolute top-0.5 left-0.5 size-7 rounded-full bg-muted transition-transform duration-300 motion-reduce:transition-none",
  option:
    "relative cursor-pointer rounded-full p-1.5 text-muted-foreground transition-colors has-focus-visible:outline-2 has-focus-visible:outline-primary",
  icon: "size-4",
};

const subscribe = () => () => {};

function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const selected = hydrated
    ? options.find((option) => option.value === theme)
    : undefined;

  return (
    <fieldset className={styles.group}>
      <legend className="sr-only">테마</legend>
      {selected && (
        <span
          aria-hidden
          className={`${styles.indicator} ${selected.position}`}
        />
      )}
      {options.map(({ value, label, icon, color }) => (
        <label
          key={value}
          className={`${styles.option} ${color}`}
          title={label}
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={selected?.value === value}
            onChange={() => setTheme(value)}
            className="sr-only"
          />
          <StateIcon
            icon={icon}
            active={selected?.value === value}
            className={styles.icon}
          />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
