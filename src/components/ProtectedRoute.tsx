import { Navigate, Outlet } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { baseSepolia } from '@reown/appkit/networks'

export default function ProtectedRoute() {
    const { address, status, chainId } = useAccount()

    const isLoading = status === 'reconnecting' || status === 'connecting'

    // Only consider verified if connected to Base Sepolia
    const verifiedAddress = address && chainId === baseSepolia.id ? address : null

    if (isLoading) {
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
