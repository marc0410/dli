import type { ElementType } from "react";

const IconsaxElement = "iconsax-icon" as unknown as ElementType;

type IconProps = {
  name: string;
  size?: number;
  className?: string;
  label?: string;
  type?: "linear" | "outline" | "twotone" | "bulk" | "broken" | "bold";
};

export function Icon({ name, size = 20, className, label, type = "linear" }: IconProps) {
  return <IconsaxElement
    name={name}
    size={size}
    type={type}
    className={`inline-flex shrink-0 align-middle ${className ?? ""}`}
    aria-hidden={label ? undefined : true}
    aria-label={label}
    role={label ? "img" : undefined}
  />;
}
