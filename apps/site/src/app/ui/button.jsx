// shadcn Button, wired to the site's own button styles (style.css: .btn, .or, .ligne, .petit)
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '../lib/cn.js';

export const buttonVariants = cva('btn cursor-pointer border-0 disabled:pointer-events-none disabled:opacity-60', {
  variants: {
    variant: { or: 'or', ligne: 'ligne', petit: 'petit' },
  },
  defaultVariants: { variant: 'or' },
});

export function Button({ className, variant, asChild = false, fleche = false, children, ...props }) {
  const C = asChild ? Slot : 'button';
  return (
    <C className={cn(buttonVariants({ variant }), className)} {...props}>
      {asChild ? children : <>{children}{fleche && <span className="fl" aria-hidden="true">→</span>}</>}
    </C>
  );
}
