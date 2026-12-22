import Link from "next/link";
import { getImageProps } from "next/image";
import { ArrowRight } from "lucide-react";
import { BookButton } from "@/components/shared/BookingProvider";

/** Art-directed hero: separate mobile (portrait) and desktop (wide) images in a single <picture>. */
export function HomeHero({ heading, text, primary, secondary, image, imageMobile }: { heading: string; text: string; primary: string; secondary: string; image: string; imageMobile: string }) {
  const alt = "Smiling care support worker sitting with an older adult in a bright, welcoming living room";
  const common = { alt, quality: 75 };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: safe(image, "/images/hero/hero-desktop.webp"), width: 2400, height: 1200, sizes: "60vw" });
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: safe(imageMobile, "/images/hero/hero-mobile.webp"), width: 1080, height: 1600, sizes: "100vw", preload: true });
  const words = heading.split(/(?<=\.)\s+/);

  return (
    <section className="relative isolate overflow-hidden bg-charcoal" aria-labelledby="hero-heading">
      <div className="relative h-[clamp(300px,62vw,520px)] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%]">
        <picture>
          <source media="(min-width: 1024px)" srcSet={desktop} sizes="60vw" />
          <source media="(max-width: 1023px)" srcSet={mobile} sizes="100vw" />
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img {...rest} className="absolute inset-0 size-full object-cover object-[50%_12%] lg:object-[30%_center]" fetchPriority="high" />
        </picture>
        {/* desktop curved divider */}
        <svg className="absolute inset-y-0 -left-px hidden h-full w-40 lg:block xl:w-48" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H62C30 30 28 70 56 100H0Z" fill="#101719" />
          <path d="M62 0C30 30 28 70 56 100" fill="none" stroke="#00BDB8" strokeWidth="5" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 14 }} />
        </svg>
        {/* mobile curved divider */}
        <svg className="absolute inset-x-0 -bottom-px h-16 w-full sm:h-20 lg:hidden" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 20V9C30 -2 65 -2 100 10V20Z" fill="#101719" />
          <path d="M0 9C30 -2 65 -2 100 10" fill="none" stroke="#00BDB8" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 8 }} />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/30 to-transparent lg:hidden" aria-hidden="true" />
      </div>

      <div className="container-x relative">
        <div className="max-w-xl pt-6 pb-16 sm:pb-20 lg:flex lg:min-h-[600px] lg:max-w-[44%] lg:flex-col lg:justify-center lg:py-24 xl:min-h-[660px]">
          <h1 id="hero-heading" className="animate-fade-up font-display text-[2.6rem] leading-[1.04] font-extrabold tracking-tight text-white sm:text-6xl xl:text-7xl">
            {words.map((w, i) => (<span key={i} className="block sm:inline">{w}{i < words.length - 1 ? " " : ""}</span>))}
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-lg leading-relaxed text-white/85 [animation-delay:120ms] sm:text-xl">{text}</p>
          <div className="mt-9 flex animate-fade-up flex-col gap-3 [animation-delay:220ms] sm:flex-row sm:gap-4">
            <BookButton className="btn-primary px-8 text-base">{primary}</BookButton>
            <Link href="/services" className="btn-outline-light px-8 text-base">{secondary}<ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function safe(src: string, fallback: string) {
  return src && (src.startsWith("/images/") || src.startsWith("/api/uploads/")) ? src : fallback;
}
