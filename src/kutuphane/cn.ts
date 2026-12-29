import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...girdi: ClassValue[]) {
  return twMerge(clsx(girdi))
}
