'use client'

import { useState } from 'react'
import { Package } from 'lucide-react'

export default function ProductCardImage({ src, alt }: { src?: string; alt: string }) {
  const [error, setError] = useState(false)

  if (!src || error) {
    return (
      <div className="bg-gray-50 rounded-lg h-36 flex items-center justify-center mb-3 flex-shrink-0">
        <Package className="h-12 w-12 text-gray-200" />
      </div>
    )
  }

  return (
    <div className="bg-gray-50 rounded-lg h-36 overflow-hidden mb-3 flex-shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        className="w-full h-full object-cover"
      />
    </div>
  )
}
