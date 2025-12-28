import { useState, useEffect } from 'react'
import CreateAssetModal from '../components/CreateAssetModal'
import type { Asset } from '../types/assets'
import { useVerification } from '../context/VerificationContext'

// Mock data for initial render or fallback
const MOCK_ASSETS: Asset[] = [
    {
        id: '1',
        merchant_id: 'm_123',
        name: 'Loyalty Point',
        type: 'FUNGIBLE',
        image_url: 'https://placehold.co/100x100/8b5cf6/ffffff?text=PTS',
        ticker: 'PTS',
        created_at: new Date().toISOString()
    },
    {
        id: '2',
        merchant_id: 'm_123',
        name: 'Vip Access Pass',
        type: 'NFT',
        image_url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?q=80&w=2832&auto=format&fit=crop',
        ticker: 'VIP',
        collection_name: 'Vip Access Pass',
        contract_address: '0x123...abc',
        created_at: new Date().toISOString()
    }
]

export default function Assets() {
    const [assets, setAssets] = useState<Asset[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const { verifiedAddress } = useVerification()


    const fetchAssets = async () => {
        setIsLoading(true)
        try {
            // Replace with actual merchant_id from context/auth
            const res = await fetch(`${import.meta.env.VITE_API_URL}/api/user/${verifiedAddress}`)
            if (res.ok) {
                const data = await res.json()
                setAssets(data)
            } else {
                // Fallback to mock data if backend not ready
                console.warn('Using mock data')
                setAssets(MOCK_ASSETS)
            }
        } catch (error) {
            console.error('Failed to fetch assets', error)
            setAssets(MOCK_ASSETS)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchAssets()
    }, [])

    return (
        <div className="w-full max-w-6xl p-6 mx-auto animate-fade-in relative z-0">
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
                <div className="flex justify-center py-20">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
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
                        <div key={asset.id} className="group relative bg-surface/50 border border-white/5 rounded-2xl overflow-hidden hover:border-primary/30 transition-all hover:shadow-lg hover:shadow-primary/5">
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
                                    <p className="text-sm text-zinc-400">{asset.collection_name}</p>
                                )}
                                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                                    <span className="text-xs text-zinc-500">
                                        {asset.contract_address
                                            ? `${asset.contract_address.slice(0, 6)}...`
                                            : 'Pending Deployment'}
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
