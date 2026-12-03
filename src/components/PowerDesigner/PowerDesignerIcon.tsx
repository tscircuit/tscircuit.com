import type { ComponentProps } from "react"

export function PowerDesignerIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x={6} y={2} width={12} height={14} rx={2} />
      <path d="M2 9h4m12 0h4M12 16v5M9 21h6M9 7h6M9 11h1m4 0h1" />
    </svg>
  )
}
