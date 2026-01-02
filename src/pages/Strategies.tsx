import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import type { Strategy } from '../types/strategies'
import axios from 'axios'

export default function Strategies() {
    const navigate = useNavigate()
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null
    const [strategies, setStrategies] = useState<Strategy[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchStrategies = async () => {
        if (!verifiedAddress) return

        setIsLoading(true)
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/merchant/strategies/${verifiedAddress}`)
            if (res.data) {
                // Determine if res.data is the array or if it's nested
                const data = Array.isArray(res.data) ? res.data : (res.data.strategies || [])
                setStrategies(data)
            } else {
                setStrategies([])
            }
        } catch (error) {
            console.error('Failed to fetch strategies', error)
            setStrategies([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (verifiedAddress) {
            fetchStrategies()
        } else {
            setIsLoading(false)
        }
    }, [verifiedAddress])

    return (
        <div className="container mx-auto px-4 pt-28 pb-8 animate-fade-in max-w-7xl">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Payment Strategies</h1>
                    <p className="text-zinc-400">Automate your payment flows with triggers and conditions.</p>
                </div>
                <button
                    onClick={() => navigate('/strategies/new')}
                    className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl transition-all hover:shadow-lg hover:shadow-primary/20"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Create Strategy
                </button>
            </div>

            {isLoading ? (
                <div className="grid gap-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-surface/30 border border-white/5 rounded-2xl p-6 animate-pulse">
                            <div className="h-6 w-1/3 bg-white/10 rounded mb-4"></div>
                            <div className="h-4 w-1/2 bg-white/10 rounded"></div>
                        </div>
                    ))}
                </div>
            ) : strategies.length === 0 ? (
                <div className="bg-surface/30 border border-white/5 rounded-3xl p-12 text-center flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-500"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No strategies yet</h3>
                    <p className="text-zinc-400 max-w-md mb-8">
                        Create your first strategy to start automating discounts, rewards, and token-gated experiences.
                    </p>
                    <button
                        onClick={() => navigate('/strategies/new')}
                        className="px-6 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg transition-colors border border-white/5"
                    >
                        Build Strategy
                    </button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {strategies.map((strategy) => (
                        <div
                            key={strategy._id || strategy.strategy_id}
                            onClick={() => navigate(`/strategies/${strategy.strategy_id || strategy._id}`)}
                            className="group bg-surface/50 border border-white/5 rounded-2xl p-6 hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5 cursor-pointer"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-xl font-bold text-white">{strategy.name}</h3>
                                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${strategy.is_active ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                                            {strategy.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                    <p className="text-zinc-400 text-sm">
                                        {strategy.rules.length} Rule{strategy.rules.length !== 1 ? 's' : ''} configured
                                    </p>
                                </div>
                                <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path><path d="M12 5l7 7-7 7"></path></svg>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-white/5 flex gap-4 text-sm text-zinc-500 font-mono">
                                <div>ID: {strategy.strategy_id}</div>
                                {strategy.priority && <div>Priority: {strategy.priority}</div>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
