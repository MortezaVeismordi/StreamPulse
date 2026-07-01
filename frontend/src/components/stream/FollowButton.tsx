'use client'
import { useState } from 'react'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'next/navigation'

export function FollowButton({ username, initialFollowing = false, className = '' }: { username: string, initialFollowing?: boolean, className?: string }) {
  const [following, setFollowing] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)
  const user = useAuthStore(s => s.user)
  const router = useRouter()

  const toggle = async () => {
    if (!user) { router.push('/login'); return }
    setLoading(true)
    try {
      const res = await api.post(`/users/${username}/follow/`)
      setFollowing(res.data.following)
    } catch {}
    setLoading(false)
  }

  return (
    <Button
      variant={following ? 'secondary' : 'primary'}
      onClick={toggle}
      disabled={loading}
      className={className}
    >
      {following ? 'Unfollow' : 'Follow'}
    </Button>
  )
}
