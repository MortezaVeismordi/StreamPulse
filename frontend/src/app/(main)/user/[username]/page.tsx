'use client'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { useParams } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { FollowButton } from '@/components/stream/FollowButton'
import Link from 'next/link'

export default function UserProfilePage() {
  const { username } = useParams() as { username: string }
  const { data: user } = useQuery({
    queryKey: ['user', username],
    queryFn: async () => (await api.get(`/users/${username}/`)).data
  })
  return (
    <>
      <Header />
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">{user?.display_name || user?.username}</h1>
            <p className="text-zinc-400">@{user?.username} • {user?.followers_count || 0} followers</p>
            <p className="text-zinc-300 mt-2">{user?.bio}</p>
          </div>
          {user && <FollowButton username={user.username} />}
        </div>
        <Link href={`/user/${username}/videos`} className="text-violet-400">View VODs →</Link>
      </div>
    </>
  )
}
