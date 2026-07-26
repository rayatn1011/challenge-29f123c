import { Link } from "@tanstack/react-router";

import { challengeRegistry } from "@/shared/config";

const challengePresentation = {
  "/challenges/product-management": {
    preview: "product-management",
  },
  "/challenges/cart-discount": {
    preview: "cart-discount",
  },
} as const satisfies Record<
  (typeof challengeRegistry)[number]["route"],
  {
    preview: "product-management" | "cart-discount";
  }
>;

type ChallengePreviewProps = {
  title: string;
  type: (typeof challengePresentation)[keyof typeof challengePresentation]["preview"];
  icon: (typeof challengeRegistry)[number]["icon"];
};

function ChallengePreview({ title, type, icon: Icon }: ChallengePreviewProps) {
  return (
    <div
      aria-label={`${title}視覺預覽`}
      className="h-40 w-full overflow-hidden bg-muted/50 ring-1 ring-foreground/10 lg:h-30"
      role="img"
    >
      {type === "product-management" ? (
        <div aria-hidden="true" className="grid h-full grid-cols-[2fr_1fr] gap-px bg-border">
          <div className="flex flex-col gap-px bg-background">
            <div className="flex h-9 items-center gap-2 bg-muted px-3">
              <span className="size-2 rounded-full bg-foreground/20" />
              <span className="h-1.5 w-16 rounded-full bg-foreground/20" />
            </div>
            {[0, 1, 2].map((row) => (
              <div className="grid flex-1 grid-cols-[auto_1fr] items-center gap-3 px-3" key={row}>
                <span className="size-5 bg-muted" />
                <span className="h-1.5 rounded-full bg-foreground/15" />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center bg-muted">
            <Icon className="size-7 text-muted-foreground" />
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-5"
        >
          <div className="flex flex-col gap-2">
            <span className="h-1.5 w-12 rounded-full bg-foreground/15" />
            <span className="text-lg font-medium tracking-tight">1,200</span>
          </div>
          <Icon className="size-7 text-muted-foreground" />
          <div className="flex flex-col items-end gap-2">
            <span className="h-1.5 w-10 rounded-full bg-foreground/15" />
            <span className="text-lg font-medium tracking-tight">1,000</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function ChallengeOverviewPage() {
  return (
    <nav aria-label="Challenge 索引" className="relative w-full px-6">
      <div
        aria-hidden="true"
        className="hidden justify-between gap-10 border-b pt-15 pb-2 text-sm tracking-tight text-muted-foreground uppercase lg:flex lg:text-base"
      >
        <p className="w-1/4">Challenge</p>
        <p className="w-2/4">Description</p>
        <p className="w-1/4 text-right">Preview</p>
      </div>
      <ul>
        {challengeRegistry.map((challenge, index) => {
          const presentation = challengePresentation[challenge.route];

          return (
            <li className="border-b" key={challenge.route}>
              <Link
                aria-label={`開啟${challenge.title} Challenge`}
                className="group flex w-full flex-col justify-between gap-10 py-10 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:flex-row lg:py-15"
                to={challenge.route}
              >
                <div className="flex gap-4 text-xl font-medium tracking-tighter uppercase lg:w-1/4">
                  <p>{String(index + 1).padStart(2, "0")}</p>
                  <div className="flex flex-col gap-1 text-2xl lg:text-3xl">
                    <h2>{challenge.title}</h2>
                  </div>
                </div>
                <p className="leading-tight lg:w-2/4">{challenge.summary}</p>
                <div className="w-full lg:w-1/4 lg:pl-20">
                  <ChallengePreview
                    icon={challenge.icon}
                    title={challenge.title}
                    type={presentation.preview}
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
