"use client";
import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/** Fade-up on scroll using IntersectionObserver + CSS (transform/opacity only). State-driven so re-renders keep it visible. */
export function Reveal({ children, as: Tag = "div", delay = 0, className = "", ...rest }: { children: ReactNode; as?: ElementType; delay?: number; className?: string; [k: string]: unknown }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setVisible(true); io.disconnect(); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);
  return (
    <Tag ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`} style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}
