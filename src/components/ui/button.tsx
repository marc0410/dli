import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "wine" | "paper" | "quiet" };

const tones = {
  wine: "bg-wine text-white hover:bg-[#55242e]",
  paper: "border border-line bg-white text-ink hover:border-wine/50 hover:bg-[#f8f1ee]",
  quiet: "text-muted hover:bg-black/5 hover:text-ink"
};

export function Button({ tone = "paper", className = "", ...props }: Props) {
  return <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine disabled:cursor-not-allowed disabled:opacity-45 ${tones[tone]} ${className}`} {...props} />;
}
