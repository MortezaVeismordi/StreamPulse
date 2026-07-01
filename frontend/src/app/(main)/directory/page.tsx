'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Header } from '@/components/layout/Header'
import { CategoryCard } from '@/components/stream/CategoryCard'

export default function DirectoryPage() {
  const { data } = useQuery({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const r = await api.get('/categories/')
      return r.data.results || r.data
    }
  })
  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Browse Categories</h1>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {(data || []).map((c:any) => <CategoryCard key={c.id} category={c} />)}
        </div>
      </div>
    </>
  )
}
