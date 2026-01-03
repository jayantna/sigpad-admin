import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { useActiveAccount, useActiveWalletChain, useActiveWallet, useDisconnect } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'

export default function Header() {
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const wallet = useActiveWallet()
    const { disconnect } = useDisconnect()
    const navigate = useNavigate()
    const location = useLocation()

    // Only consider verified if connected to Base Sepolia
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null

    const handleLogout = () => {
        if (wallet) {
            disconnect(wallet)
        }
        navigate('/')
    }

    const isActive = (path: string) => location.pathname.startsWith(path)

    return (
        <>
            <header className="fixed top-0 left-0 w-full p-6 flex justify-between items-center z-50 bg-surface/80 backdrop-blur-xl border-b border-white/5">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                    <span className="text-2xl font-bold tracking-tighter bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        SigPad Admin
                    </span>
                </div>
                {verifiedAddress && (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/assets')}
                            className={`px-4 py-2 text-sm font-medium transition-colors rounded-full ${isActive('/assets') && !isActive('/assets/view') ? 'text-white bg-white/10' : 'text-zinc-300 hover:text-white'}`}
                        >
                            Assets
                        </button>
                        <button
                            onClick={() => navigate('/transfer')}
                            className={`px-4 py-2 text-sm font-medium transition-colors rounded-full ${isActive('/transfer') ? 'text-white bg-white/10' : 'text-zinc-300 hover:text-white'}`}
                        >
                            Transfer
                        </button>
                        <button
                            onClick={() => navigate('/strategies')}
                            className={`px-4 py-2 text-sm font-medium transition-colors rounded-full ${isActive('/strategies') ? 'text-white bg-white/10' : 'text-zinc-300 hover:text-white'}`}
                        >
                            Strategies
                        </button>
                        <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                            <span className="text-sm font-mono text-zinc-300">
                                {verifiedAddress.slice(0, 6)}...{verifiedAddress.slice(-4)}
                            </span>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(verifiedAddress)
                                    toast.success('Address copied to clipboard')
                                }}
                                className="p-1 hover:text-white text-zinc-400 transition-colors"
                                title="Copy Address"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                </svg>
                            </button>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="px-5 py-2 text-sm font-medium text-white/80 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:text-white transition-all hover:border-white/20"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </header>
        </>
    )
}
