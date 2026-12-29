import type { ComponentProps } from 'react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { cn } from '@/kutuphane/cn'

function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-3', className)} {...props} />
}

/** Geniş dokunma alanlı seçenek: bütün satır tıklanır. */
function RadioCard({ className, children, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-card"
      className={cn(
        'group flex min-h-14 cursor-pointer items-center gap-4 rounded-lg border border-input bg-background px-4 py-3 text-left text-lg transition-colors hover:border-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:hover:border-input disabled:hover:bg-background',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft data-[state=checked]:ring-1 data-[state=checked]:ring-primary',
        className,
      )}
      {...props}
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-input group-data-[state=checked]:border-primary">
        <RadioGroupPrimitive.Indicator className="size-3 rounded-full bg-primary" />
      </span>
      <span>{children}</span>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioCard }
