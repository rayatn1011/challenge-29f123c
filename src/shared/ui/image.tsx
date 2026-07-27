import { ImageOffIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/shared/lib/cn";

import { Skeleton } from "./skeleton";

type ImageProps = Omit<React.ComponentPropsWithRef<"img">, "alt" | "className"> & {
  alt: string;
  className?: string;
  fallbackLabel?: string;
  imgClassName?: string;
};

function ImageContent({
  alt,
  fallbackLabel,
  imgClassName,
  onError,
  onLoad,
  src,
  ...props
}: ImageProps) {
  const [status, setStatus] = useState<"error" | "loaded" | "loading">("loading");

  return src === undefined || status === "error" ? (
    <span
      role="img"
      aria-label={fallbackLabel ?? alt}
      className="flex size-full items-center justify-center bg-muted text-muted-foreground"
    >
      <ImageOffIcon aria-hidden="true" />
    </span>
  ) : (
    <>
      {status === "loading" ? (
        <Skeleton aria-hidden="true" className="absolute inset-0 size-full rounded-[inherit]" />
      ) : null}
      <img
        {...props}
        src={src}
        alt={alt}
        className={cn(
          "size-full rounded-[inherit]",
          status === "loading" && "invisible",
          imgClassName,
        )}
        onError={(event) => {
          setStatus("error");
          onError?.(event);
        }}
        onLoad={(event) => {
          setStatus("loaded");
          onLoad?.(event);
        }}
      />
    </>
  );
}

function Image({ className, ...props }: ImageProps) {
  return (
    <span data-slot="image" className={cn("relative inline-flex overflow-hidden", className)}>
      <ImageContent key={props.src} {...props} />
    </span>
  );
}

export { Image };
export type { ImageProps };
