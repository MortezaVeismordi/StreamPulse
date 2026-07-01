'use client'
import { Header } from '@/components/layout/Header'
import { useAuthStore } from '@/stores/authStore'
import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function SettingsPage() {
  const user = useAuthStore(s => s.user)
  const fetchMe = useAuthStore(s => s.fetchMe)
  const [display_name, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (user) { setDisplayName(user.display_name || ''); setBio(user.bio || '') }
  }, [user])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    await api.patch('/users/me/', { display_name, bio, avatar_url: null })
    setSaved(true)
    fetchMe()
    setTimeout(()=>setSaved(false), 2000)
  }

  return (
    <>
      <Header />
      <div className="max-w-2xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Account Settings</h1>
        <form onSubmit={save} className="card p-4 space-y-3">
          <div><label className="text-sm text-zinc-400">Display name</label><Input value={display_name} onChange={e=>setDisplayName(e.target.value)} maxLength={50} /></div>
          <div><label className="text-sm text-zinc-400">Bio</label><textarea value={bio} onChange={e=>setBio(e.target.value)} maxLength={500} className="input h-24" /></div>
          <div className="flex items-center gap-3">
            <Button>Save</Button>
            {saved && <span className="text-green-400 text-sm">Saved</span>}
          </div>
          <div className="text-sm text-zinc-500">Username: {user?.username} • Email: {user?.email}</div>
        </form>
        <div className="mt-4"><a href="/settings/notifications" className="text-violet-400 text-sm">Notification preferences →</a></div>
      </div>
    </>
  )
}
