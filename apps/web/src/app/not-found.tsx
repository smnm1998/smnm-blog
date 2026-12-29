import type { Metadata } from "next";
import Link from "next/link";
import { StatusMessage, statusAction } from "./_components/status-message";

export const metadata: Metadata = { title: "페이지를 찾을 수 없음" };

export default function NotFound() {
  return (
    <StatusMessage
      title="페이지를 찾을 수 없습니다"
      description="주소가 바뀌었거나 없는 페이지입니다"
    >
      <Link href="/" className={statusAction}>
        홈으로 가기
      </Link>
    </StatusMessage>
  );
}
