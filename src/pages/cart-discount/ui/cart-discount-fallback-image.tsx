import { ImageOffIcon } from "lucide-react";
import { useState } from "react";

interface CartDiscountFallbackImageProps {
  alt: string;
  src?: string;
}

export function CartDiscountFallbackImage({ alt, src }: CartDiscountFallbackImageProps) {
  const [failed, setFailed] = useState(false);

  return src !== undefined && !failed ? (
    <img
      src={src}
      alt={alt}
      className="size-20 rounded-lg object-cover"
      onError={() => setFailed(true)}
    />
  ) : (
    <span
      role="img"
      aria-label={`${alt} 圖片預留位置`}
      className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
    >
      <ImageOffIcon aria-hidden="true" className="size-6" />
    </span>
  );
}
