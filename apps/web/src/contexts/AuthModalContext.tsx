'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import AuthModal from '@/components/auth/AuthModal'

interface AuthModalContextType {
  showAuthModal: () => void
  hideAuthModal: () => void
  isAuthModalOpen: boolean
}

const AuthModalContext = createContext<AuthModalContextType>({
  showAuthModal: () => {},
  hideAuthModal: () => {},
  isAuthModalOpen: false,
})

export function useAuthModal() {
  return useContext(AuthModalContext)
}

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const showAuthModal = () => setIsOpen(true)
  const hideAuthModal = () => setIsOpen(false)

  return (
    <AuthModalContext.Provider
      value={{
        showAuthModal,
        hideAuthModal,
        isAuthModalOpen: isOpen,
      }}
    >
      {children}
      <AuthModal
        isOpen={isOpen}
        onClose={hideAuthModal}
        onSuccess={() => {
          hideAuthModal()
        }}
      />
    </AuthModalContext.Provider>
  )
}
