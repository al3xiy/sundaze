import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-12 w-full min-w-0 rounded-2xl border border-line bg-white/75 px-4 text-[14px] font-light tracking-[0.005em] text-ink shadow-[inset_0_1px_2px_rgba(23,22,20,0.03)] transition-all duration-300 ease-silk outline-none selection:bg-sun/25 selection:text-ink file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-faint focus-visible:border-ink/20 focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-ink/[0.05] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
