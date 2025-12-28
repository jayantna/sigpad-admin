import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, decodeEventLog } from 'viem'
import type { AssetType, CreateAssetRequest } from '../types/assets'
import { abi as ERC20Abi } from '../abi/CraftERC20Token/abi'
import { abi as ERC721Abi } from '../abi/CraftERC721Token/abi'

// TODO: Update with actual Factory addresses on Base Sepolia
const FACTORY_ADDRESS_ERC20 = import.meta.env.VITE_FACTORY_ADDRESS_ERC20
const FACTORY_ADDRESS_ERC721 = import.meta.env.VITE_FACTORY_ADDRESS_ERC721

interface CreateAssetModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export default function CreateAssetModal({ isOpen, onClose, onSuccess }: CreateAssetModalProps) {
    const [name, setName] = useState('')
    const [type, setType] = useState<AssetType>('FUNGIBLE')
    const [imageUrl, setImageUrl] = useState('')
    const [ticker, setTicker] = useState('')
    const [initialSupply, setInitialSupply] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [txHash, setTxHash] = useState<`0x${string}` | undefined>(undefined)

    const { writeContractAsync } = useWriteContract()
    const { isLoading: isConfirming, isSuccess: isConfirmed, data: receipt } = useWaitForTransactionReceipt({
        hash: txHash,
    })

    // Handle post-deployment logic
    useEffect(() => {
        if (isConfirmed && receipt) {
            const handleSuccess = async () => {
                try {
                    // Start backend sync
                    // Find the TokenCrafted event
                    let deployedAddress = ''

                    const currentAbi = type === 'FUNGIBLE' ? ERC20Abi : ERC721Abi

                    for (const log of receipt.logs) {
                        try {
                            const decoded = decodeEventLog({
                                abi: currentAbi,
                                data: log.data,
                                topics: log.topics,
                            })
                            if (decoded.eventName === 'TokenCrafted') {
                                // @ts-ignore
                                deployedAddress = decoded.args.tokenContract
                                break
                            }
                        } catch (e) {
                            // verify next log
                        }
                    }

                    if (!deployedAddress) {
                        toast.error('Token deployed but address not found in logs')
                        console.error('Could not find TokenCrafted event in logs', receipt)
                        // Continues with empty address or returns? 
                        // We will continue to try saving to backend
                    } else {
                        toast.success(`Token Deployed at ${deployedAddress.slice(0, 6)}...${deployedAddress.slice(-4)}`)
                    }

                    const payload: CreateAssetRequest = {
                        name,
                        type,
                        image_url: imageUrl || (type === 'FUNGIBLE' ? 'https://placehold.co/100x100/8b5cf6/ffffff?text=Token' : ''),
                        ticker,
                        initial_supply: type === 'FUNGIBLE' ? initialSupply : undefined,
                        collection_name: type === 'NFT' ? name : undefined,
                        contract_address: deployedAddress || undefined
                    }

                    // Mocking the API call if backend is not reachable for testing, 
                    // but code assumes localhost:8080 as per instructions.
                    const response = await fetch(`${import.meta.env.VITE_API_URL}/admin/assets`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    })

                    if (!response.ok) {
                        console.warn('Backend not reachable, but token deployed on-chain')
                    }

                    toast.success('Asset created successfully')
                    onSuccess()
                    onClose()
                    // Reset state
                    setTxHash(undefined)
                    setIsSubmitting(false)
                } catch (error) {
                    console.error('Post-deployment error:', error)
                    toast.error('Token deployed but failed to save to backend')
                    setIsSubmitting(false)
                }
            }
            handleSuccess()
        }
    }, [isConfirmed, receipt, type, name, ticker, initialSupply, imageUrl, onSuccess, onClose])

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        setTxHash(undefined)

        try {
            let hash: `0x${string}`

            if (type === 'FUNGIBLE') {
                if (!FACTORY_ADDRESS_ERC20) {
                    throw new Error('ERC20 Factory Address not configured')
                }
                hash = await writeContractAsync({
                    address: FACTORY_ADDRESS_ERC20,
                    abi: ERC20Abi,
                    functionName: 'mintERC20Token',
                    args: [parseEther(initialSupply || '0'), name, ticker]
                })
            } else {
                if (!FACTORY_ADDRESS_ERC721) {
                    throw new Error('ERC721 Factory Address not configured')
                }
                hash = await writeContractAsync({
                    address: FACTORY_ADDRESS_ERC721,
                    abi: ERC721Abi,
                    functionName: 'mintERC721Token',
                    args: [name, ticker]
                })
            }

            setTxHash(hash)
            toast.info('Transaction submitted. Waiting for confirmation...')
            // isSubmitting stays true until useEffect handles success or we handle error here
        } catch (error: any) {
            console.error(error)
            toast.error(error.message || 'Failed to deploy asset')
            setIsSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-lg p-8 bg-surface border border-white/10 rounded-2xl shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>

                <h2 className="text-2xl font-bold text-white mb-6">Create New Asset</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                    {/* Type Switcher */}
                    <div className="flex p-1 bg-white/5 rounded-lg border border-white/5">
                        <button
                            type="button"
                            onClick={() => setType('FUNGIBLE')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${type === 'FUNGIBLE'
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            Fungible Token
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('NFT')}
                            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${type === 'NFT'
                                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                                : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            NFT Collection
                        </button>
                    </div>

                    {type === 'FUNGIBLE' ? (
                        /* FUNGIBLE FORM */
                        <div className="space-y-4 animate-fade-in">
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Asset Name</label>
                                <input
                                    required
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Gold Coin"
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Symbol (Ticker)</label>
                                <input
                                    required
                                    type="text"
                                    value={ticker}
                                    onChange={(e) => setTicker(e.target.value)}
                                    placeholder="e.g. GLD"
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Initial Supply</label>
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="1"
                                    // allowNegative={false} // This is not a standard HTML attribute
                                    value={initialSupply}
                                    onChange={(e) => setInitialSupply(e.target.value)}
                                    placeholder="e.g. 1000000"
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                                <p className="text-xs text-zinc-500 pt-1">
                                    ℹ️ Asset owner can mint more tokens anytime.
                                </p>
                            </div>
                        </div>
                    ) : (
                        /* NFT FORM */
                        <div className="space-y-4 animate-fade-in">
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Collection Name</label>
                                <input
                                    required
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Royal Gold Series"
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Symbol</label>
                                <input
                                    required
                                    type="text"
                                    value={ticker}
                                    onChange={(e) => setTicker(e.target.value)}
                                    placeholder="e.g. RGS"
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm text-zinc-400">Collection Image URL</label>
                                <input
                                    required
                                    type="url"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://..."
                                    className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                />
                            </div>
                            <p className="text-xs text-zinc-500">
                                ℹ️ Asset owners can mint new NFTs to this collection anytime.
                            </p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting || isConfirming}
                        className="mt-4 w-full py-3.5 text-base font-semibold text-white bg-primary rounded-xl transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting || isConfirming ? (isConfirming ? 'Confirming...' : 'Signing...') : (type === 'FUNGIBLE' ? 'Create Token' : 'Create Collection')}
                    </button>
                </form>
            </div>
        </div>
    )
}
