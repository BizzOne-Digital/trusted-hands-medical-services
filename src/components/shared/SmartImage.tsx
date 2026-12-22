"use client";
import Image, { type ImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/images/placeholder.svg";

/** next/image with a graceful fallback for broken, missing, or legacy local-path URLs. */
export function SmartImage({ src, alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  const value = typeof src === "string" ? src : src;
  const usable = typeof value === "string" ? value.startsWith("/images/") || value.startsWith("/api/uploads/") || value.startsWith("/logo/") : true;
  const finalSrc = failed || !value || !usable ? PLACEHOLDER : value;
  return (
    <Image
      {...props}
      src={finalSrc}
      alt={alt}
      unoptimized={finalSrc === PLACEHOLDER || props.unoptimized}
      onError={() => setFailed(true)}
    />
  );
}
