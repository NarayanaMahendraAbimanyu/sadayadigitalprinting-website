import type { ReactNode } from "react";

type PillButtonProps = {
  href: string;
  children: ReactNode;
  external?: boolean;
  size?: "sm" | "md";
  full?: boolean;
  onClick?: () => void;
  className?: string;
};

const SIZES = {
  sm: {
    root: "gap-3 py-1.5 pl-5 pr-1.5",
    dot: "right-3",
    box: "h-7 w-7",
    icon: "h-3.5 w-3.5",
    shift: "group-hover:translate-x-6 group-focus-visible:translate-x-6",
    from: "-translate-x-6",
  },
  md: {
    root: "gap-4 py-1.5 pl-6 pr-1.5",
    dot: "right-4",
    box: "h-9 w-9",
    icon: "h-4 w-4",
    shift: "group-hover:translate-x-8 group-focus-visible:translate-x-8",
    from: "-translate-x-8",
  },
} as const;

export default function PillButton({
  href,
  children,
  external = false,
  size = "md",
  full = false,
  onClick,
  className = "",
}: PillButtonProps) {
  const s = SIZES[size];

  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`group relative items-center overflow-hidden rounded-full bg-[#EB8517] text-sm font-semibold text-white outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[#EB8517] focus-visible:ring-offset-2 motion-reduce:transition-none ${
        full ? "flex w-full justify-between" : "inline-flex"
      } ${s.root} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1/2 -mt-2 h-4 w-4 scale-0 rounded-full bg-[#ff8800] transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[48] group-focus-visible:scale-[48] motion-reduce:transition-none ${s.dot}`}
      />

      <span className="relative z-10 block h-5 overflow-hidden">
        <span className="block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1/2 group-focus-visible:-translate-y-1/2 motion-reduce:transition-none">
          <span className="block h-5 whitespace-nowrap leading-5">{children}</span>
          <span className="block h-5 whitespace-nowrap leading-5" aria-hidden="true">
            {children}
          </span>
        </span>
      </span>

      <span className={`relative z-10 block shrink-0 ${s.box}`}>
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-white/70 motion-safe:animate-ping group-hover:hidden group-focus-visible:hidden"
          style={{ animationDuration: "2.4s" }}
        />
        <span
          className={`relative flex items-center justify-center overflow-hidden rounded-full bg-white text-[#EB8517] ${s.box}`}
        >
          <svg
            className={`absolute transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${s.icon} ${s.shift}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          <svg
            className={`absolute transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none ${s.icon} ${s.from}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
    </a>
  );
}