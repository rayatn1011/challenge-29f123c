import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useLayoutEffect } from "react";

import { formatChallengeDocumentTitle } from "@/shared/config";
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Spinner,
} from "@/shared/ui";
import { useChallengeShellTitle } from "@/widgets/challenge-shell";

function useLifecycleDocumentTitle(pageTitle: string) {
  useChallengeShellTitle(pageTitle);

  useLayoutEffect(() => {
    document.title = formatChallengeDocumentTitle(pageTitle);
  }, [pageTitle]);
}

export function RoutePending() {
  return (
    <Empty aria-labelledby="pending-title" aria-live="polite" role="status">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Spinner aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle id="pending-title">載入中</EmptyTitle>
        <EmptyDescription>正在準備頁面，請稍候。</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  useLifecycleDocumentTitle("發生錯誤");

  function recover() {
    reset();
    void router.invalidate();
  }

  return (
    <Empty aria-labelledby="error-title">
      <EmptyHeader>
        <EmptyDescription>Challenge</EmptyDescription>
        <EmptyTitle id="error-title">無法載入頁面</EmptyTitle>
        <EmptyDescription>發生暫時性錯誤，請再試一次。</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" onClick={recover}>
          再試一次
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function RouteNotFound() {
  useLifecycleDocumentTitle("找不到頁面");

  return (
    <Empty aria-labelledby="page-title">
      <EmptyHeader>
        <EmptyTitle>404，找不到此頁面</EmptyTitle>
        <EmptyDescription>這個頁面不存在，請確認網址後再試一次。</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button nativeButton={false} render={(props) => <Link {...props} role="link" to="/" />}>
          返回首頁
        </Button>
      </EmptyContent>
    </Empty>
  );
}
