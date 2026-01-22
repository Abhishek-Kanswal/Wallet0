'use client'

import { useState, useEffect } from 'react'
import { Search, ChevronDown } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import FilterSidebar from '@/components/filter-sidebar'
import DappCard, { DappCardSkeleton } from '@/components/dapp-card'
import AlchemyPromo from '@/components/alchemy-promo'
import { Suspense } from 'react'
import Loading from './loading' // Import the loading component

interface CustomDapp {
  id: number
  name: string
  categories: string[]
  tags: string[]
  description: string
  tokens: string[]
  chains: string[]
  website: string
  twitter: string
  logo: string
  score?: number
}

const dapps = [
  {
    id: 1,
    name: 'Uniswap',
    categories: ['Best-in-Class Apps'],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Uniswap enables permissionless token swaps using automated liquidity pools.',
    tokens: ['eth', 'uniswap'],
    chains: ['eth', 'arbitrum', 'base', 'bnb'],
    website: 'https://uniswap.org',
    twitter: 'https://x.com/Uniswap',
    logo: '/dex/uniswap.jpg',
  },
  
  {
    id: 2,
    name: 'Relay',
    categories: ['Ecosystem Partners'],
    tags: ['Bridges'],
    description: 'Relay provides fast cross-chain asset transfers with a simple user experience.',
    tokens: ['eth'],
    chains: ['eth', 'arbitrum', 'base'],
    website: 'https://relay.link',
    twitter: 'https://x.com/relay_chain',
    logo: '/dex/relay.jpg',
    score: 1800,
  },
  {
    id: 3,
    name: 'PancakeSwap',
    categories: ['Best-in-Class Apps'],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'PancakeSwap enables fast, low-fee token swaps using automated liquidity pools.',
    tokens: ['bnb', 'eth'],
    chains: ['bnb', 'eth', 'arbitrum'],
    website: 'https://pancakeswap.finance',
    twitter: 'https://x.com/PancakeSwap',
    logo: '/dex/pancacke.jpg',
    score: 1800,
  },
  {
    id: 4,
    name: 'Aerodrome',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'SushiSwap provides decentralized token swaps with cross-chain liquidity support.',
    tokens: ['eth'],
    chains: ['eth', 'arbitrum', 'base'],
    website: 'https://sushi.com',
    twitter: 'https://x.com/SushiSwap',
    logo: '/dex/aerodrome.jpg',
    score: 1800,
  },
  {
    id: 5,
    name: '1inch',
    categories: ['Ecosystem Partners'],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: '1inch aggregates liquidity across DEXs to offer optimized token swap rates.',
    tokens: ['eth'],
    chains: ['eth', 'arbitrum', 'base'],
    website: 'https://1inch.io',
    twitter: 'https://x.com/1inch',
    logo: '/dex/1inch.jpg',
    score: 1800,
  },
  {
    id: 6,
    name: 'Cowswap',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Curve enables highly efficient stablecoin and correlated asset trading.',
    tokens: ['eth'],
    chains: ['eth', 'arbitrum'],
    website: 'https://curve.fi',
    twitter: 'https://x.com/CurveFinance',
    logo: '/dex/cowswap.jpg',
    score: 1800,
  },
  {
    id: 7,
    name: 'Rubic',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Curve enables highly efficient stablecoin and correlated asset trading.',
    tokens: ['eth'],
    chains: ['bitcoin','eth', 'arbitrum'],
    website: 'https://curve.fi',
    twitter: 'https://x.com/CurveFinance',
    logo: '/dex/rubic.jpg',
    score: 1800,
  },
  {
    id: 8,
    name: 'rhino',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Curve enables highly efficient stablecoin and correlated asset trading.',
    tokens: ['eth'],
    chains: ['eth', 'arbitrum'],
    website: 'https://curve.fi',
    twitter: 'https://x.com/CurveFinance',
    logo: '/dex/rhino.jpg',
    score: 1800,
  },
  {
    id: 9,
    name: 'Jupiter',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Curve enables highly efficient stablecoin and correlated asset trading.',
    tokens: ['eth'],
    chains: ['solana'],
    website: 'https://curve.fi',
    twitter: 'https://x.com/CurveFinance',
    logo: '/dex/jupiter.jpg',
    score: 1800,
  },
  {
    id: 10,
    name: 'raydium',
    categories: [],
    tags: ['Decentralized Exchanges (DEXs)'],
    description: 'Curve enables highly efficient stablecoin and correlated asset trading.',
    tokens: ['eth'],
    chains: ['solana'],
    website: 'https://curve.fi',
    twitter: 'https://x.com/CurveFinance',
    logo: '/dex/raydium.jpg',
    score: 1800,
  },
]


export default function Page() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedChain, setSelectedChain] = useState<string | null>(null)
  const [itemsPerPage] = useState(50)
  const totalResults = 140
  const [customDapp, setCustomDapp] = useState<CustomDapp | null>(null)
  const [isLoadingCustom, setIsLoadingCustom] = useState(false)

  // Check if input is a URL
  const isUrl = (str: string): boolean => {
    try {
      const url = new URL(str.startsWith('http') ? str : `https://${str}`)
      return url.hostname.includes('.')
    } catch {
      return false
    }
  }

  // Extract domain name from URL
  const getDomainName = (url: string): string => {
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
      return urlObj.hostname.replace('www.', '')
    } catch {
      return url
    }
  }

  // Fetch custom dapp data when URL is pasted
  useEffect(() => {
    const fetchCustomDapp = async () => {
      if (!isUrl(searchQuery)) {
        setCustomDapp(null)
        return
      }

      setIsLoadingCustom(true)
      const url = searchQuery.startsWith('http') ? searchQuery : `https://${searchQuery}`

      try {
        // 1. Get X account from the FindX API
        const xRes = await fetch(
          `/api/findX?url=${encodeURIComponent(url)}`
        )
        
        let twitterUrl = ''
        let score = 1600
        let siteName = ''
        
        if (xRes.ok) {
          const xData = await xRes.json()
          twitterUrl = xData.xAccount || ''
          siteName = xData.project || ''
          
          // 2. If we have a Twitter URL, fetch the Ethos score
          if (twitterUrl) {
            const username = twitterUrl.match(/(?:x\.com|twitter\.com)\/([^\/\?]+)/)?.[1]
            if (username) {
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
                  const ethosData = await ethosRes.json()
                  if (ethosData && ethosData.length > 0 && ethosData[0]?.score !== undefined) {
                    score = Math.round(ethosData[0].score)
                  }
                }
              } catch (e) {
                console.error('Failed to fetch Ethos score:', e)
              }
            }
          }
        }

        // 3. Create custom dapp object
        const domain = getDomainName(url)
        const name = siteName || domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1)
        
        setCustomDapp({
          id: 9999,
          name: name,
          categories: ['Custom'],
          tags: ['User Added'],
          description: `Website: ${domain}`,
          tokens: [],
          chains: [],
          website: url,
          twitter: twitterUrl,
          logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
          score: score,
        })
      } catch (error) {
        console.error('Failed to fetch custom dapp:', error)
        // Still show the card with basic info
        const domain = getDomainName(url)
        const name = domain.split('.')[0].charAt(0).toUpperCase() + domain.split('.')[0].slice(1)
        setCustomDapp({
          id: 9999,
          name: name,
          categories: ['Custom'],
          tags: ['User Added'],
          description: `Website: ${domain}`,
          tokens: [],
          chains: [],
          website: url,
          twitter: '',
          logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
          score: 1600,
        })
      } finally {
        setIsLoadingCustom(false)
      }
    }

    // Debounce the fetch
    const timeoutId = setTimeout(fetchCustomDapp, 500)
    return () => clearTimeout(timeoutId)
  }, [searchQuery])

  const filteredDapps = dapps.filter(dapp => {
    const matchesSearch = dapp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dapp.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesChain = !selectedChain || dapp.chains.includes(selectedChain)
    return matchesSearch && matchesChain
  })

  return (
    <div className="min-h-screen  p-6" style={{
    backgroundImage: `
      radial-gradient(at 0% 0%, hsla(220,100%,95%,1) 0, transparent 50%),
      radial-gradient(at 50% 0%, hsla(260,100%,95%,1) 0, transparent 50%),
      radial-gradient(at 100% 0%, hsla(190,100%,95%,1) 0, transparent 50%)
    `,
  }}>
      <div className="flex gap-6 max-w-7xl mx-auto">
        {/* Filter as regular div in body */}
        <div className="w-72 flex-shrink-0 sticky top-6 h-fit">
          <FilterSidebar selectedChain={selectedChain} onChainSelect={setSelectedChain} />
        </div>

        {/* Main Content */}
        <main className="flex-1">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            {/* Search Bar */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-blue-500" />
              <Input
                type="text"
                placeholder="Search for a dapp"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 py-2 bg-white border border-purple-200 rounded-lg text-gray-700 placeholder-blue-500"
              />
            </div>

            {/* Results Info */}
            <div className="flex items-center gap-4 flex-shrink-0">
              <span className="text-sm text-gray-600">Show</span>
              <Button variant="outline" className="border-gray-300 text-gray-700 gap-2 bg-transparent">
                1-{itemsPerPage} <ChevronDown className="w-4 h-4" />
              </Button>
              <span className="text-sm text-blue-600">of {totalResults} results</span>
            </div>
          </div>

          {/* Cards Grid */}
          <Suspense fallback={<Loading />}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Show skeleton or custom dapp card when URL is detected */}
              {isLoadingCustom && <DappCardSkeleton />}
              {customDapp && !isLoadingCustom && (
                <DappCard key="custom" dapp={customDapp} />
              )}
              {filteredDapps.map((dapp) => (
                <DappCard key={dapp.id} dapp={dapp} />
              ))}
              {/* Alchemy Promo Card */}
              <AlchemyPromo />
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  )
}
