import { useRouterState } from "@tanstack/react-router";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { challengeRegistry } from "@/shared/config";
import {
  Separator,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/shared/ui";

import { ChallengeBrand } from "./challenge-brand";
import { ChallengeNavigation } from "./challenge-navigation";
import { ThemeSelector } from "./theme-selector";

type ChallengeShellProps = {
  children: ReactNode;
};

const ChallengeShellTitleContext = createContext<
  Dispatch<SetStateAction<string | undefined>> | undefined
>(undefined);

export function useChallengeShellTitle(title: string) {
  const setTitle = useContext(ChallengeShellTitleContext);

  useLayoutEffect(() => {
    setTitle?.(title);

    return () => {
      setTitle?.(undefined);
    };
  }, [setTitle, title]);
}

function ChallengeShellLayout({
  children,
  titleOverride,
}: ChallengeShellProps & { titleOverride: string | undefined }) {
  const pageTitle = useRouterState({
    select: (routerState) => {
      if (routerState.matches.some((match) => match.status === "error")) {
        return "發生錯誤";
      }

      if (
        routerState.matches.some(
          (match) => match.status === "notFound" || match.globalNotFound === true,
        )
      ) {
        return "找不到頁面";
      }

      if (routerState.location.pathname === "/") {
        return "總覽";
      }

      return (
        challengeRegistry.find((challenge) => challenge.route === routerState.location.pathname)
          ?.title ?? "找不到頁面"
      );
    },
  });
  const { isMobile, openMobile, setOpenMobile, state } = useSidebar();

  function finishNavigation() {
    if (isMobile) {
      setOpenMobile(false);
    }
  }

  const triggerLabel = isMobile
    ? openMobile
      ? "關閉導覽選單"
      : "開啟導覽選單"
    : state === "collapsed"
      ? "展開側邊欄"
      : "收合側邊欄";

  return (
    <>
      <Sidebar aria-label="Challenge 側邊欄" collapsible="icon" role="complementary">
        <SidebarHeader>
          <ChallengeBrand onNavigate={finishNavigation} />
        </SidebarHeader>
        <SidebarContent>
          <ChallengeNavigation onNavigate={finishNavigation} />
        </SidebarContent>
        <SidebarFooter>
          <ThemeSelector />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="min-w-0" id="main-content">
        <header className="flex h-16 min-w-0 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger
            aria-expanded={isMobile ? openMobile : state === "expanded"}
            aria-label={triggerLabel}
            className="-ml-1"
          />
          <Separator
            className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            orientation="vertical"
          />
          <h1 className="min-w-0 flex-1 truncate text-sm font-semibold" id="page-title">
            {titleOverride ?? pageTitle}
          </h1>
        </header>
        <div className="flex flex-1 flex-col p-4">{children}</div>
      </SidebarInset>
    </>
  );
}

export function ChallengeShell({ children }: ChallengeShellProps) {
  const [titleOverride, setTitleOverride] = useState<string>();

  return (
    <ChallengeShellTitleContext.Provider value={setTitleOverride}>
      <SidebarProvider>
        <ChallengeShellLayout titleOverride={titleOverride}>{children}</ChallengeShellLayout>
      </SidebarProvider>
    </ChallengeShellTitleContext.Provider>
  );
}
