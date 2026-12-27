import type { Icon } from "@phosphor-icons/react";

const styles = {
  box: "relative block shrink-0",
  layer:
    "absolute inset-0 size-full transition-opacity duration-300 motion-reduce:transition-none",
};

type StateIconProps = {
  icon: Icon;
  active: boolean;
  className: string;
};

export function StateIcon({ icon: Icon, active, className }: StateIconProps) {
  return (
    <span aria-hidden className={`${styles.box} ${className}`}>
      <Icon className={`${styles.layer} ${active ? "opacity-0" : ""}`} />
      <Icon
        weight="fill"
        className={`${styles.layer} ${active ? "" : "opacity-0"}`}
      />
    </span>
  );
}
