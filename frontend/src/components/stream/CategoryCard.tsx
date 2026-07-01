import Link from 'next/link'
import type { Category } from '@/types'

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link href={`/browse/category/${category.slug}`} className="card p-4 hover:bg-zinc-800 transition block">
      <div className="font-semibold">{category.name}</div>
      <div className="text-xs text-zinc-400 mt-1">{category.live_streams_count || 0} viewers</div>
      {category.description && (
        <div className="text-xs text-zinc-500 mt-1 line-clamp-2">{category.description}</div>
      )}
    </Link>
  )
}
