import Image from "next/image";
import { useState } from "react";
import styles from "./ProductImage.module.scss";

interface IProductImageProps {
  src: string | null;
  alt: string;
  sizes: string;
}

// The fallback stays visible underneath until the photo loads, and for good if it fails.
// Remount (key) per product so a failure on one item never sticks to the next.
export const ProductImage = ({ src, alt, sizes }: IProductImageProps) => {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");

  return (
    <>
      <span className={styles.fallback} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
          <rect x="3" y="4" width="18" height="16" />
          <circle cx="9" cy="10" r="1.75" />
          <path d="m3 17 5-5 4 4 3-3 6 6" />
        </svg>
      </span>
      {src && state !== "failed" ? (
        <Image
          className={`${styles.image} ${state === "loaded" ? styles.loaded : ""}`}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          onLoad={() => setState("loaded")}
          onError={() => setState("failed")}
        />
      ) : null}
    </>
  );
};
