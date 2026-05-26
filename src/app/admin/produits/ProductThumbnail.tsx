'use client'

import { useState } from 'react'
import { Package } from 'lucide-react'

export default function ProductThumbnail({ src }: { src: string | undefined }) {
  const [error, setError] = useState(false)

  if (!src || error) {
    return (
      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
        <Package className="h-5 w-5 text-gray-300" />
      </div>
    )
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      onError={() => setError(true)}
      className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0"
    />
  )
}
