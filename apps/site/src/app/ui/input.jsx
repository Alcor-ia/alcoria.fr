import { cn } from '../lib/cn.js';

export function Input({ className, type = 'text', ...props }) {
  return (
    <input type={type} className={cn(
      'flex h-13 w-full rounded-(--radius) border border-input bg-transparent px-4 font-texte text-base text-foreground transition-colors',
      'placeholder:text-muted-foreground hover:border-muted-foreground focus-visible:border-primary disabled:opacity-50',
      className)} {...props} />
  );
}
