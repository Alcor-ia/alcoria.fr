import { cn } from '../lib/cn.js';

export function Textarea({ className, ...props }) {
  return (
    <textarea className={cn(
      'flex min-h-36 w-full resize-y rounded-(--radius) border border-input bg-transparent px-4 py-3 font-texte text-base text-foreground transition-colors',
      'placeholder:text-muted-foreground hover:border-muted-foreground focus-visible:border-primary disabled:opacity-50',
      className)} {...props} />
  );
}
