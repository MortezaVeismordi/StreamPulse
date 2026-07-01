'use client'
import { useState } from 'react'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const setTokens = useAuthStore(s => s.setTokens)
  const router = useRouter()
  const [err, setErr] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    try {
      const res = await api.post('/auth/login/', { email, password })
      setTokens(res.data.access, res.data.refresh)
      router.push('/')
    } catch {
      setErr('Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm card p-6 space-y-4">
        <h1 className="text-xl font-bold">Login to StreamPlatform</h1>
        <Input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
        <Input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
        {err && <p className="text-red-400 text-sm">{err}</p>}
        <Button className="w-full" type="submit">Login</Button>
        <p className="text-sm text-zinc-400">No account? <Link href="/register">Register</Link> • <Link href="/forgot-password">Forgot?</Link></p>
      </form>
    </div>
  )
}
