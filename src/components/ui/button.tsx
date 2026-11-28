"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Botão tátil 3D estilo Duolingo (border-b-4 + afundar ao clicar) */
const buttonVariants = cva(
  "focus-ring inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-extrabold uppercase tracking-wide transition-[transform,filter,border-width,background-color] duration-100 disabled:pointer-events-none disabled:opacity-50 active:translate-y-[4px] active:border-b-0 active:mb-[4px]",
  {
    variants: {
      variant: {
        primary: "bg-emerald-500 text-white border-b-4 border-emerald-700 hover:brightness-110",
        violet: "bg-violet-500 text-white border-b-4 border-violet-700 hover:brightness-110",
        sky: "bg-sky-500 text-white border-b-4 border-sky-700 hover:brightness-110",
        amber: "bg-amber-500 text-white border-b-4 border-amber-700 hover:brightness-110",
        danger: "bg-rose-500 text-white border-b-4 border-rose-700 hover:brightness-110",
        outline:
          "bg-surface text-fg border-2 border-b-4 border-line hover:bg-surface-2 active:border-b-2 active:mb-[2px] active:translate-y-[2px]",
        ghost:
          "text-muted hover:bg-surface-2 hover:text-fg active:translate-y-0 active:mb-0 normal-case tracking-normal font-bold",
        custom: "text-white border-b-4 hover:brightness-110",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-[52px] px-7 text-[15px]",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";
