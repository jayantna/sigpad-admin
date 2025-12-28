import { Navigate, Outlet } from 'react-router-dom'
import { useVerification } from '../context/VerificationContext'

export default function ProtectedRoute() {
    const { verifiedAddress, isLoading } = useVerification()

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
