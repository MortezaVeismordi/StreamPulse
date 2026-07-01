'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { NotificationsBell } from './NotificationsPanel'

export function Header() {
  const { user, logout } = useAuthStore()
  const [q, setQ] = useState('')
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-6">
        <Link href="/" className="font-bold text-lg text-white">StreamPlatform</Link>
        <Link href="/browse" className="text-zinc-300 hover:text-white text-sm hidden sm:block">Browse</Link>
        <form onSubmit={submit} className="flex-1 max-w-md mx-4 hidden md:block">
          <Input placeholder="Search streams, users, categories…" value={q} onChange={e=>setQ(e.target.value)} />
        </form>
        <div className="flex-1 md:hidden" />
        <div className="flex items-center gap-3">
          {user && <NotificationsBell />}
          {user ? (
            <div className="relative">
              <button onClick={()=>setMenuOpen(!menuOpen)} className="text-sm text-zinc-300 hover:text-white">
                {user.display_name || user.username} ▾
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 card p-2 text-sm z-50" onMouseLeave={()=>setMenuOpen(false)}>
                  <Link href={`/user/${user.username}`} className="block px-3 py-2 hover:bg-zinc-800 rounded">Profile</Link>
                  <Link href="/dashboard" className="block px-3 py-2 hover:bg-zinc-800 rounded">Dashboard</Link>
                  <Link href="/dashboard/stream-key" className="block px-3 py-2 hover:bg-zinc-800 rounded">Stream Key</Link>
                  <Link href="/settings" className="block px-3 py-2 hover:bg-zinc-800 rounded">Settings</Link>
                  <button onClick={logout} className="w-full text-left px-3 py-2 hover:bg-zinc-800 rounded text-red-400">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost text-sm">Log in</Link>
              <Link href="/register" className="btn btn-primary text-sm">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
