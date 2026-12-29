import type { Metadata } from "next";

export const metadata: Metadata = { title: "공부" };

export default function StudyPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">공부</h1>
      <p className="mt-2 text-muted-foreground">아직 글이 없습니다.</p>
    </>
  );
}
