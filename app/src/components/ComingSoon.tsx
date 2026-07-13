import type { LucideIcon } from "lucide-react";

export default function ComingSoon({
  icon: Icon,
  eyebrow,
  title,
  description,
  phase,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  phase: string;
}) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-10 py-24 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-base-850 text-gold-400">
        <Icon size={24} />
      </div>
      <div className="mb-1.5 text-[12px] font-medium uppercase tracking-wide text-gold-400">{eyebrow}</div>
      <h1 className="mb-3 text-[20px] font-semibold text-base-50">{title}</h1>
      <p className="text-[13.5px] leading-relaxed text-base-400">{description}</p>
      <div className="mt-5 rounded-full border border-base-700 px-3.5 py-1.5 text-[11.5px] text-base-500">
        {phase}
      </div>
    </div>
  );
}
