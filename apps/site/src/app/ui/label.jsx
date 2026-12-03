import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '../lib/cn.js';

export function Label({ className, ...props }) {
  return <LabelPrimitive.Root className={cn('font-texte text-sm font-semibold text-muted-foreground', className)} {...props} />;
}
