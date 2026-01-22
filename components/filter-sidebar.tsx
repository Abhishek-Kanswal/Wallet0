'use client'

import { ChevronUp } from 'lucide-react'
import { useState } from 'react'

const chains = [
  { name: 'Arbitrum', logo: '/arbitrum.jpg', key: 'arbitrum' },
  { name: 'Base', logo: '/base.jpg', key: 'base' },
  { name: 'Bitcoin', logo: '/bitcoin.jpg', key: 'bitcoin' },
  { name: 'BNB Chain', logo: '/bnb.jpg', key: 'bnb' },
  { name: 'Ethereum', logo: '/etherum.jpg', key: 'eth' },
  { name: 'Solana', logo: '/solana.jpg', key: 'solana' },
]

interface FilterSidebarProps {
  selectedChain: string | null
  onChainSelect: (chain: string | null) => void
}

export default function FilterSidebar({ selectedChain, onChainSelect }: FilterSidebarProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="bg-white border border-purple-200 rounded-lg p-6">
      

      {/* Explore By Chain */}
      <div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full mb-4 cursor-pointer hover:opacity-70"
        >
          <h3 className="text-sm font-semibold text-gray-900">Explore By Chain</h3>
          <ChevronUp
            className={`w-4 h-4 text-gray-500 transition-transform ${
              isExpanded ? '' : 'rotate-180'
            }`}
          />
        </button>

        {isExpanded && (
          <div className="space-y-3">
            {chains.map((chain) => (
              <button
                key={chain.name}
                onClick={() => onChainSelect(selectedChain === chain.key ? null : chain.key)}
                className={`flex items-center gap-3 w-full p-2 rounded-lg transition-colors ${
                  selectedChain === chain.key
                    ? 'bg-purple-100 border border-purple-300'
                    : 'hover:bg-purple-50'
                }`}
              >
                <img src={chain.logo} alt={`${chain.name} logo`} className="w-6 h-6 rounded-full flex-shrink-0" />
                <span className={`text-sm text-left ${selectedChain === chain.key ? 'text-purple-700 font-medium' : 'text-gray-700'}`}>{chain.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
