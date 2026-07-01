import { cn } from '@/lib/utils'
import React from 'react'

export function Button({ variant='primary', className='', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary'|'secondary'|'ghost'|'danger' }) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'bg-red-600 hover:bg-red-500 text-white btn'
  }
  return <button className={cn('btn', variants[variant] || variants.primary, className)} {...props} />
}
