import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import type { Asset } from '../types/assets'

export default function AssetView() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const contractAddress = searchParams.get('contract_address')
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null
    const [asset, setAsset] = useState<Asset | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        if (!verifiedAddress) return

        if (!contractAddress) {
            setIsLoading(false)
            return
        }

        const fetchAsset = async () => {
            setIsLoading(true)
            try {
                const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}/api/merchant/${verifiedAddress}`
                const res = await axios.get(url, {
                    params: {
                        contract_address: contractAddress
                    }
                })
                setAsset(res.data)
            } catch (err) {
                console.error('Failed to fetch asset details', err)
            } finally {
                setIsLoading(false)
            }
        }

        fetchAsset()
    }, [verifiedAddress, contractAddress])

    if (isLoading) {
        return (
            <div className="w-full max-w-4xl mx-auto p-6 animate-pulse">
                <div className="h-8 w-32 bg-white/5 rounded mb-8"></div>
                <div className="bg-surface/30 border border-white/5 rounded-3xl p-8">
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="w-full md:w-1/3 aspect-square bg-white/5 rounded-2xl"></div>
                        <div className="flex-1 space-y-4">
                            <div className="h-10 w-3/4 bg-white/5 rounded"></div>
                            <div className="h-6 w-1/2 bg-white/5 rounded"></div>
                            <div className="h-24 w-full bg-white/5 rounded mt-8"></div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!asset) {
        return (
            <div className="w-full max-w-4xl mx-auto p-6 flex flex-col items-center justify-center min-h-[50vh]">
                <h2 className="text-2xl font-bold text-white mb-4">Asset not found</h2>
                <button
                    onClick={() => navigate('/assets')}
                    className="px-6 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl transition-colors"
                >
                    Back to Assets
                </button>
            </div>
        )
    }

    return (
        <div className="w-full max-w-4xl mx-auto px-6 pt-28 pb-6 animate-fade-in">
            <button
                onClick={() => navigate('/assets')}
                className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform">
                    <path d="M19 12H5" />
                    <path d="M12 19l-7-7 7-7" />
                </svg>
                Back to Assets
            </button>

            <div className="bg-surface/50 border border-white/5 rounded-3xl overflow-hidden backdrop-blur-xl">
                <div className="flex flex-col md:flex-row">
                    <div className="w-full md:w-1/3 p-8 bg-black/20 flex items-center justify-center border-b md:border-b-0 md:border-r border-white/5">
                        <div className="relative group w-full aspect-square max-w-[300px]">
                            {asset.type === 'FUNGIBLE' ? (
                                <div className="w-full h-full rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_50px_rgba(139,92,246,0.2)]">
                                    <span className="text-4xl font-bold text-primary font-mono">{asset.ticker}</span>
                                </div>
                            ) : (
                                <img
                                    src={asset.image_url}
                                    alt={asset.name}
                                    className="w-full h-full object-cover rounded-2xl shadow-2xl"
                                    onError={(e) => {
                                        const target = e.currentTarget
                                        target.onerror = null
                                        target.src = `https://placehold.co/400x400/202020/ffffff?text=${asset.ticker || 'NFT'}`
                                    }}
                                />
                            )}
                            <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10 text-xs font-bold tracking-wider text-white">
                                {asset.type}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 p-8">
                        <div className="flex items-start justify-between mb-6">
                            <div>
                                <h1 className="text-4xl font-bold text-white mb-2">{asset.name}</h1>
                                <p className="text-xl text-primary font-mono tracking-wide">{asset.ticker}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Last Updated</p>
                                <p className="text-zinc-300 font-mono text-sm">
                                    {new Date(asset.updatedAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="p-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors group">
                                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Contract Address</p>
                                <div className="flex items-center gap-3">
                                    <code className="text-white font-mono text-sm break-all">{asset.contract_address}</code>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(asset.contract_address)}
                                        className="p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                                        title="Copy Address"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                    <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Initial Supply</p>
                                    <p className="text-2xl font-bold text-white font-mono">
                                        {parseInt(asset.initial_supply || '0').toLocaleString()}
                                    </p>
                                </div>
                                <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                                    <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Status</p>
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                        <p className="text-white font-medium">Active</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
