'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AvatarDecoration } from '@/components/avatar-decoration'
import { Skeleton } from '@/components/ui/skeleton'
import { Globe } from 'lucide-react'
import { useEffect, useState } from 'react'

interface Dapp {
  id: number
  name: string
  icon?: string
  logo?: string
  categories: string[]
  tags: string[]
  description: string
  tokens: string[]
  chains?: string[]
  website?: string
  twitter?: string
  score?: number
}

const tokenColors: Record<string, string> = {
  eth: 'bg-gray-400 text-gray-900',
  solana: 'bg-gray-500 text-white',
  uniswap: 'bg-gray-600 text-white',
  aave: 'bg-gray-700 text-white',
}

const chainLogos: Record<string, string> = {
  eth: '/etherum.jpg',
  arbitrum: '/arbitrum.jpg',
  base: '/base.jpg',
  bnb: '/bnb.jpg',
  bitcoin: '/bitcoin.jpg',
  solana: '/solana.jpg',
}

export function DappCardSkeleton() {
  return (
    <Card className="bg-gray-50 border border-gray-200 rounded-lg p-6 flex flex-col h-full animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-start gap-3 mb-4">
        <Skeleton className="w-[100px] h-[100px] rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-24" />
        </div>
      </div>

      {/* Description Skeleton */}
      <div className="space-y-2 mb-4 flex-grow">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>

      {/* Footer Skeleton */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-200">
        <div className="flex gap-3">
          <Skeleton className="w-5 h-5 rounded-full" />
          <Skeleton className="w-5 h-5 rounded-full" />
        </div>
        <div className="flex gap-1">
          <Skeleton className="w-5 h-5 rounded-full" />
          <Skeleton className="w-5 h-5 rounded-full" />
          <Skeleton className="w-5 h-5 rounded-full" />
        </div>
      </div>
    </Card>
  )
}

export default function DappCard({ dapp }: { dapp: Dapp }) {
  const [score, setScore] = useState<number | null>(dapp.score ?? null)
  const [isLoading, setIsLoading] = useState(false)

  // Extract Twitter username from URL
  const getTwitterUsername = (url?: string): string | null => {
    if (!url) return null
    const match = url.match(/(?:x\.com|twitter\.com)\/([^\/\?]+)/)
    return match ? match[1] : null
  }

  useEffect(() => {
    const fetchEthosScore = async () => {
      const username = getTwitterUsername(dapp.twitter)
      if (!username) return

      setIsLoading(true)
      try {
        const ethosRes = await fetch(
          "https://api.ethos.network/api/v2/users/by/x",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accountIdsOrUsernames: [username],
            }),
          }
        )

        if (ethosRes.ok) {
          const data = await ethosRes.json()
          // Extract score from the response
          if (data && data.length > 0 && data[0]?.score !== undefined) {
            setScore(Math.round(data[0].score))
          }
        }
      } catch (error) {
        console.error('Failed to fetch Ethos score:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchEthosScore()
  }, [dapp.twitter])

  const displayScore = score ?? dapp.score ?? 1600

  return (
    <Card className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:shadow-sm hover:border-gray-300 transition-all flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <AvatarDecoration value={String(displayScore)}>
          {dapp.logo ? (
            <img src={dapp.logo} alt={`${dapp.name} logo`} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl">{dapp.icon}</span>
          )}
        </AvatarDecoration>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900">{dapp.name}</h3>
        </div>
      </div>

      

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-grow">
        {dapp.description}
      </p>

      {/* Footer - Social Links & Chain Logos */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-200">
        {/* Social Links - Left */}
        <div className="flex gap-3">
          {dapp.twitter && (
            <a
              href={`https://www.ethos.network/profile/x/${getTwitterUsername(dapp.twitter)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 transition-colors w-5 h-5 flex items-center justify-center"
              title="Ethos Profile"
            >
              <img src="/ethos2.svg" alt="Ethos" className="w-4 h-4" />
            </a>
          )}
          {dapp.website && (
            <a
              href={dapp.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 transition-colors"
              title="Website"
            >
              <Globe className="w-5 h-5" />
            </a>
          )}
          {dapp.twitter && (
            <a
              href={dapp.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700 transition-colors"
              title="X (Twitter)"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          )}
        </div>

        {/* Chain Logos - Right */}
        {dapp.chains && dapp.chains.length > 0 && (
          <div className="flex items-center gap-1">
            {dapp.chains.length > 3 && (
              <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-xs font-medium flex items-center justify-center">
                +{dapp.chains.length - 3}
              </span>
            )}
            {dapp.chains.slice(0, 3).map((chain) => (
              chainLogos[chain] && (
                <img
                  key={chain}
                  src={chainLogos[chain]}
                  alt={`${chain} logo`}
                  className="w-5 h-5 rounded-full"
                  title={chain.charAt(0).toUpperCase() + chain.slice(1)}
                />
              )
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
