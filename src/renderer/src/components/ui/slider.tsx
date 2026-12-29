import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Slider({
  className,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-45",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative h-[3px] w-full grow overflow-hidden rounded-full bg-ink/15"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute h-full rounded-full bg-sun"
        />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        data-slot="slider-thumb"
        aria-label={props["aria-label"]}
        className="block size-3 rounded-full border border-ink/15 bg-card shadow-[0_1px_5px_rgba(0,0,0,0.3)] transition-[transform,box-shadow] duration-300 ease-silk hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      />
    </SliderPrimitive.Root>
  )
}

export { Slider }
