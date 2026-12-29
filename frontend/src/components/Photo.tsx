import type { ImgHTMLAttributes } from "react";
import { photoSrcSet } from "@/lib/photos";

interface PhotoProps extends ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

export function Photo({ src, alt, sizes = "100vw", loading = "lazy", ...props }: PhotoProps) {
  return (
    <img src={src} srcSet={photoSrcSet(src)} sizes={sizes} alt={alt} loading={loading} decoding="async" {...props} />
  );
}
