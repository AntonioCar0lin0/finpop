"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import * as React from "react";
import { cn } from "@/lib/utils";

interface Props extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  color?: string;
  label: string;
}

export function Slider({ className, color = "#8B5CF6", label, ...props }: Props) {
  return (
    <SliderPrimitive.Root className={cn("slider-root w-full", className)} {...props}>
      <SliderPrimitive.Track className="relative h-2.5 grow overflow-hidden rounded-full bg-surface-2 ring-1 ring-line">
        <SliderPrimitive.Range className="absolute h-full rounded-full" style={{ background: color }} />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={label}
        className="focus-ring block h-6 w-6 cursor-grab rounded-full border-4 bg-white shadow-md transition-transform hover:scale-110 active:cursor-grabbing"
        style={{ borderColor: color }}
      />
    </SliderPrimitive.Root>
  );
}
