import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import CreateAssetModal from '../components/CreateAssetModal'
import type { Asset } from '../types/assets'
import { useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import axios from 'axios'

// Mock data removed
const SKELETON_ITEMS = Array.from({ length: 4 })

export default function Assets() {
    const navigate = useNavigate()
    const [assets, setAssets] = useState<Asset[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null


    const fetchAssets = async () => {
        setIsLoading(true)
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/merchant/${verifiedAddress}`)
            if (res.data && res.data.contracts) {
                // The API returns contracts as an object keyed by address
                const assetsArray: Asset[] = Object.values(res.data.contracts).map((asset: any) => ({
                    ...asset,
                    // Ensure id is present, using contract_address as fallback
                    id: asset.contract_address,
                }))
                // Sort by updatedAt desc if possible, or just used as is
                setAssets(assetsArray)
            } else {
                setAssets([])
            }
        } catch (error) {
            console.error('Failed to fetch assets', error)
            setAssets([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchAssets()
    }, [])

    return (
        <div className="w-full max-w-6xl px-6 pt-28 pb-6 mx-auto animate-fade-in relative z-0">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Asset Library</h1>
                    <p className="text-zinc-400">Manage your tokens and NFT collections</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="px-6 py-3 bg-primary text-white font-semibold rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
                >
                    + Create Asset
                </button>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {SKELETON_ITEMS.map((_, i) => (
                        <div key={i} className="bg-surface/30 border border-white/5 rounded-2xl overflow-hidden animate-pulse">
                            <div className="aspect-square bg-white/5 p-6 flex items-center justify-center relative">
                                <div className="w-24 h-24 rounded-full bg-white/10"></div>
                                <div className="absolute top-3 right-3 w-12 h-5 bg-white/10 rounded-md"></div>
                            </div>
                            <div className="p-5 space-y-3">
                                <div className="h-6 w-3/4 bg-white/10 rounded"></div>
                                <div className="h-4 w-1/4 bg-white/10 rounded"></div>
                                <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                    <div className="h-4 w-24 bg-white/10 rounded"></div>
                                    <div className="w-2 h-2 rounded-full bg-white/10"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : assets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-surface/30 border border-white/5 rounded-3xl">
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-zinc-500">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12H3" /><path d="M12 3v18" /></svg>
                    </div>
                    <h3 className="text-xl font-medium text-white mb-2">No assets yet</h3>
                    <p className="text-zinc-400 mb-6 max-w-sm text-center">Create your first Fungible Token or NFT collection to get started.</p>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-6 py-2 bg-white/5 border border-white/10 text-white rounded-lg hover:bg-white/10 transition-colors"
                    >
                        Create Asset
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {assets.map(asset => (
                        <div key={asset.id || asset.contract_address} onClick={() => navigate(`/assets/view?contract_address=${asset.contract_address}`)} className="group relative bg-surface/50 border border-white/5 rounded-2xl overflow-hidden hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5 cursor-pointer">
                            <div className="aspect-square bg-gradient-to-br from-white/5 to-transparent p-6 flex items-center justify-center relative">
                                {asset.type === 'FUNGIBLE' ? (
                                    <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_30px_rgba(139,92,246,0.3)] transition-transform group-hover:scale-105">
                                        <span className="text-xl font-bold text-primary font-mono">{asset.ticker}</span>
                                    </div>
                                ) : (
                                    <img
                                        src={asset.image_url}
                                        alt={asset.name}
                                        className="w-full h-full object-cover rounded-xl transition-transform group-hover:scale-105 shadow-md"
                                        onError={(e) => {
                                            const target = e.currentTarget
                                            target.onerror = null // Prevent infinite loop
                                            // Fallback logic: replace image with a placeholder div in parent? 
                                            // Easier to just use a data URL or service for fallback text, 
                                            // but user wants "Token Symbol Name" as fallback image.
                                            // We can use placehold.co or similar dynamically
                                            target.src = `https://placehold.co/400x400/202020/ffffff?text=${asset.ticker || 'NFT'}`
                                        }}
                                    />
                                )}
                                <div className="absolute top-3 right-3 px-2 py-1 bg-black/40 backdrop-blur-md rounded-md border border-white/10 text-[10px] font-bold tracking-wider text-white">
                                    {asset.type === 'FUNGIBLE' ? 'TOKEN' : 'NFT'}
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="text-lg font-bold text-white mb-1">{asset.name}</h3>
                                {asset.type === 'FUNGIBLE' ? (
                                    <p className="text-sm font-mono text-primary">{asset.ticker}</p>
                                ) : (
                                    <p className="text-sm font-mono text-primary">{asset.ticker}</p>
                                )}
                                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                                    <span className="text-xs text-zinc-500">
                                        {asset.contract_address.slice(0, 6)}...{asset.contract_address.slice(-6)}
                                    </span>
                                    <span className={`w-2 h-2 rounded-full ${asset.contract_address ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <CreateAssetModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={() => {
                    fetchAssets()
                }}
            />
        </div>
    )
}
