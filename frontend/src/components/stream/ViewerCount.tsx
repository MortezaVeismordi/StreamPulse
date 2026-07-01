'use client'
export function ViewerCount({ count, live = true }: { count: number, live?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs bg-black/70 px-2 py-1 rounded">
      {live && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
      {count.toLocaleString()} {live ? 'watching' : 'views'}
    </span>
  )
}
