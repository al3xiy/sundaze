import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent text-[13px] font-medium tracking-[0.01em] whitespace-nowrap transition-all duration-300 ease-silk outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-ink text-primary-foreground shadow-[0_1px_1px_rgba(23,22,20,0.14),0_14px_30px_-18px_rgba(23,22,20,0.55)] hover:bg-[#2a2825] hover:shadow-[0_1px_1px_rgba(23,22,20,0.14),0_18px_36px_-18px_rgba(23,22,20,0.5)]",
        secondary:
          "border-line bg-white/70 text-ink shadow-[0_1px_1px_rgba(23,22,20,0.03)] hover:bg-white",
        outline:
          "border-line bg-transparent text-ink hover:border-ink/15 hover:bg-white/60",
        ghost: "text-muted-ink hover:bg-ink/[0.05] hover:text-ink",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/15 focus-visible:ring-destructive/25",
        link: "rounded-md text-ink underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 gap-2 px-6",
        sm: "h-9 gap-1.5 px-4 text-[12px]",
        lg: "h-12 gap-2 px-7",
        icon: "size-10",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
