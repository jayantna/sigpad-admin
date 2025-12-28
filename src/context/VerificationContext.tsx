import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useDisconnect, useAccount } from 'wagmi'

interface VerificationContextType {
    verifiedAddress: string | null
    isLoading: boolean
    login: (address: string) => void
    logout: () => void
}

const VerificationContext = createContext<VerificationContextType | undefined>(undefined)

export function VerificationProvider({ children }: { children: ReactNode }) {
    const [verifiedAddress, setVerifiedAddress] = useState<string | null>(null)
    const { disconnect } = useDisconnect()
    const { isConnected, address, status } = useAccount()

    // Consider loading if we are in the process of reconnecting (page refresh)
    // or connecting (user action, though less relevant for page load protection)
    const isLoading = status === 'reconnecting' || status === 'connecting'

    // Monitor wallet connection status
    useEffect(() => {
        // If wallet is connected, ensure session is active
        if (isConnected && address) {
            setVerifiedAddress(address)
        }

        // If wallet disconnects, logout
        if (!isConnected && status !== 'reconnecting' && status !== 'connecting') {
            setVerifiedAddress(null)
        }
    }, [isConnected, address, status])

    const login = (address: string) => {
        setVerifiedAddress(address)
    }

    const logout = () => {
        setVerifiedAddress(null)
        disconnect()
    }

    return (
        <VerificationContext.Provider value={{ verifiedAddress, isLoading, login, logout }}>
            {children}
        </VerificationContext.Provider>
    )
}

export function useVerification() {
    const context = useContext(VerificationContext)
    if (context === undefined) {
        throw new Error('useVerification must be used within a VerificationProvider')
    }
    return context
}
