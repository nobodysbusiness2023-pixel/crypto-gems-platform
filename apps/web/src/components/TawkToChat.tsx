'use client'

import { useEffect } from 'react'

export default function TawkToChat() {
  useEffect(() => {
    // Check if Tawk_API is already loaded
    if (typeof window !== 'undefined' && !(window as any).Tawk_API) {
      // Initialize Tawk_API
      ;(window as any).Tawk_API = (window as any).Tawk_API || {}
      ;(window as any).Tawk_LoadStart = new Date()

      // Create and inject the script
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://embed.tawk.to/695308edea5beb197ef2b122/1jdm5lnpa'
      script.charset = 'UTF-8'
      script.setAttribute('crossorigin', '*')

      // Find the first script tag and insert before it
      const firstScript = document.getElementsByTagName('script')[0]
      if (firstScript && firstScript.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      }
    }

    // Cleanup function (optional)
    return () => {
      // Tawk.to handles its own cleanup
    }
  }, [])

  // This component renders nothing visible
  return null
}
