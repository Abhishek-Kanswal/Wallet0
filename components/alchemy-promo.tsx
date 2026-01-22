'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function AlchemyPromo() {
  return (
    <Card className="bg-gradient-to-br from-purple-600 to-purple-800 border-0 rounded-lg p-6 text-white overflow-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/30 rounded-full -mr-20 -mt-20"></div>

      {/* Content */}
      <div className="relative z-10">
        <div className="mb-4">
          <Button
            size="sm"
            className="bg-purple-500 hover:bg-purple-600 text-white text-xs font-semibold"
          >
            Get started
          </Button>
        </div>

        <h2 className="text-3xl font-bold mb-2 text-white leading-tight">
          Build and growing wallet0 with Ethos.
        </h2>
      </div>
    </Card>
  )
}
