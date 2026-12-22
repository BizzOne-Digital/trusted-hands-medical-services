import { Reveal } from "@/components/shared/Reveal";

export function SectionHeading({ eyebrow, title, text, center = false, dark = false, id }: { eyebrow?: string; title: string; text?: string; center?: boolean; dark?: boolean; id?: string }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className={`eyebrow ${center ? "justify-center" : ""} ${dark ? "text-aqua" : ""}`}>{eyebrow}</p>}
      <h2 id={id} className={`section-title mt-3 ${dark ? "text-white" : ""}`}>{title}</h2>
      <div className={`accent-bar ${center ? "mx-auto" : ""}`} />
      {text && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-white/75" : ""}`}>{text}</p>}
    </Reveal>
  );
}
