"use client";

import { StatusMessage, statusAction } from "./_components/status-message";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <StatusMessage
      title="문제가 생겼습니다"
      description="잠시 후 다시 시도해 주세요"
    >
      <button type="button" onClick={retry} className={statusAction}>
        다시 시도
      </button>
    </StatusMessage>
  );
}
