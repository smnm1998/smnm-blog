import { container } from "./container";

const styles = {
  footer: "border-t border-border text-sm text-muted-foreground",
  inner: "flex items-center justify-between py-6",
  link: "hover:text-foreground",
};

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`${container} ${styles.inner}`}>
        <p>© 2026 smnm</p>
        <a href="https://github.com/smnm1998" className={styles.link}>
          Github
        </a>
      </div>
    </footer>
  );
}
