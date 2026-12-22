import Image from "next/image";

export function PageHero({ heading, text, image, alt, eyebrow }: { heading: string; text?: string; image: string; alt: string; eyebrow?: string }) {
  const src = image && (image.startsWith("/images/") || image.startsWith("/api/uploads/")) ? image : "/images/pages/about-hero.webp";
  return (
    <section className="relative isolate overflow-hidden bg-charcoal">
      <Image src={src} alt={alt} fill preload sizes="100vw" className="-z-10 object-cover object-center" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal via-charcoal/85 to-charcoal/35" aria-hidden="true" />
      <svg className="absolute -right-24 -bottom-24 -z-10 size-80 text-aqua/70 sm:size-[26rem]" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="6" />
      </svg>
      <div className="container-x py-20 sm:py-24 lg:py-28">
        {eyebrow && <p className="animate-fade-up text-xs font-bold tracking-[0.18em] text-aqua uppercase">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl animate-fade-up font-display text-4xl leading-[1.08] font-extrabold text-balance text-white [animation-delay:80ms] sm:text-5xl lg:text-6xl">{heading}</h1>
        {text && <p className="mt-5 max-w-2xl animate-fade-up text-lg text-white/85 [animation-delay:160ms] sm:text-xl">{text}</p>}
        <div className="mt-8 h-1 w-16 animate-fade-up rounded-full bg-aqua [animation-delay:220ms]" />
      </div>
    </section>
  );
}
