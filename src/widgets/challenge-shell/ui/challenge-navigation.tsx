import { Link } from "@tanstack/react-router";

import { challengeRegistry } from "@/shared/config";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/shared/ui";

type ChallengeNavigationProps = {
  onNavigate: () => void;
};

export function ChallengeNavigation({ onNavigate }: ChallengeNavigationProps) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>導覽</SidebarGroupLabel>
      <nav aria-label="Challenge 導覽">
        <SidebarMenu>
          {challengeRegistry.map((challenge) => (
            <SidebarMenuItem key={challenge.route}>
              <SidebarMenuButton
                render={
                  <Link
                    activeOptions={{ exact: true, includeSearch: false }}
                    activeProps={{ "aria-current": "page", "data-active": "" }}
                    onClick={onNavigate}
                    to={challenge.route}
                  />
                }
                tooltip={challenge.title}
              >
                <challenge.icon aria-hidden="true" />
                <span>{challenge.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </nav>
    </SidebarGroup>
  );
}
