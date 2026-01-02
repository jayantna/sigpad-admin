import { Navigate, Outlet } from 'react-router-dom'
import { useActiveAccount, useActiveWalletChain, useIsAutoConnecting } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'

export default function ProtectedRoute() {
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const isAutoConnecting = useIsAutoConnecting()

    const address = account?.address
    const chainId = activeChain?.id

    // Only consider verified if connected to Base Sepolia
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null

    if (isAutoConnecting) {
        return (
            <div className="flex items-center justify-center min-h-screen w-full">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        )
    }

    if (!verifiedAddress) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}
