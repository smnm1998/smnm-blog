import type { ReactNode } from "react";

const styles = {
  box: "flex flex-col items-center py-20 text-center",
  title: "text-3xl font-bold",
  description: "mt-3 text-muted-foreground",
  action: "mt-8",
};

export const statusAction =
  "inline-flex h-10 items-center rounded-full bg-primary px-5 font-medium text-primary-foreground transition-opacity hover:opacity-85 motion-reduce:transition-none";

type StatusMessageProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function StatusMessage({
  title,
  description,
  children,
}: StatusMessageProps) {
  return (
    <div className={styles.box}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.description}>{description}</p>
      <div className={styles.action}>{children}</div>
    </div>
  );
}
