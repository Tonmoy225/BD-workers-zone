"use client";

import { useEffect, useState } from "react";
import { svgPlaceholder } from "@/lib/fakeImages";

type Props = {
  src?: string;
  alt: string;
  label: string;
  className?: string;
};

/** Photo with an automatic local SVG fallback when the remote image fails. */
export default function SmartImage({ src, alt, label, className = "" }: Props) {
  const [current, setCurrent] = useState(src || svgPlaceholder(label));
  useEffect(() => {
    setCurrent(src || svgPlaceholder(label));
  }, [src, label]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      className={className}
      onError={() => setCurrent(svgPlaceholder(label))}
    />
  );
}
