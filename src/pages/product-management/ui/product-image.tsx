import { ImageOffIcon } from "lucide-react";
import { useState } from "react";

interface ProductImageProps {
  alt: string;
  canLoad?: boolean;
  className: string;
  fallbackClassName: string;
  fallbackLabel: string;
  src: string | undefined;
}

export function ProductImage({
  alt,
  canLoad = true,
  className,
  fallbackClassName,
  fallbackLabel,
  src,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  return canLoad && src !== undefined && !failed ? (
    <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />
  ) : (
    <span role="img" aria-label={fallbackLabel} className={fallbackClassName}>
      <ImageOffIcon aria-hidden="true" />
    </span>
  );
}
