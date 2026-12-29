import { ThemeSwitcher } from "@/features/theme/theme-switcher";
import { container } from "./container";
import { Logo } from "./logo";
import { Nav } from "./nav";

const styles = {
  header:
    "sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur",
  inner: "grid h-16 grid-cols-[1fr_auto_1fr] items-center",
  theme: "flex justify-self-end",
};

export function Header() {
  return (
    <header className={styles.header}>
      <div className={`${container} ${styles.inner}`}>
        <Logo />
        <Nav />
        <div className={styles.theme}>
          <ThemeSwitcher />
        </div>
      </div>
    </header>
  );
}
