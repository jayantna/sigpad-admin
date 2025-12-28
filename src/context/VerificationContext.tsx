import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useDisconnect, useAccount, useSwitchChain } from 'wagmi'
import { baseSepolia } from '@reown/appkit/networks'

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
    const { isConnected, address, status, chainId } = useAccount()
    const { switchChain } = useSwitchChain()

    // Consider loading if we are in the process of reconnecting
    const isLoading = status === 'reconnecting' || status === 'connecting'

    // Monitor wallet connection status
    useEffect(() => {
        // If wallet is connected AND on the correct network (Base Sepolia), ensure session is active
        if (isConnected && address && chainId === baseSepolia.id) {
            setVerifiedAddress(address)
        } else if (isConnected && chainId !== baseSepolia.id) {
            // Connected but wrong network - treat as not logged in
            setVerifiedAddress(null)
            // Do not auto-switch here as it requires user gesture. 
            // The UI will prompt the user.
        }

        // If wallet disconnects, logout
        if (!isConnected && status !== 'reconnecting' && status !== 'connecting') {
            setVerifiedAddress(null)
        }
    }, [isConnected, address, status, chainId, switchChain])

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
