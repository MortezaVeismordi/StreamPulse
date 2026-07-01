'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { StreamCard } from '@/components/stream/StreamCard'
import { Header } from '@/components/layout/Header'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'

export default function BrowsePage() {
  const sp = useSearchParams()
  const [category, setCategory] = useState(sp.get('category') || '')
  const [q, setQ] = useState(sp.get('q') || '')
  const [sort, setSort] = useState('viewers')

  const { data } = useQuery({
    queryKey: ['streams', category, q, sort],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (category) params.set('category', category)
      if (q) params.set('search', q)
      params.set('sort', sort)
      const r = await api.get(`/streams/?${params}`)
      return r.data.results || r.data
    }
  })

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Browse</h1>
        <div className="flex gap-3 mb-4 flex-wrap">
          <input placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)} className="input w-64" />
          <select value={sort} onChange={e=>setSort(e.target.value)} className="input w-40">
            <option value="viewers">Viewers</option>
            <option value="newest">Newest</option>
          </select>
          <input placeholder="category slug" value={category} onChange={e=>setCategory(e.target.value)} className="input w-40" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {(data || []).map((s:any) => <StreamCard key={s.id} stream={s} />)}
        </div>
      </div>
    </>
  )
}
