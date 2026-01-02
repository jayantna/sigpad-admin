import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useSendAndConfirmTransaction, useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { prepareContractCall, getContract } from 'thirdweb'
import { parseEther, decodeEventLog } from 'viem'
import axios from 'axios'
import type { AssetType, CreateAssetRequest } from '../types/assets'
import { abi as ERC20Abi } from '../abi/CraftERC20Token/abi'
import { abi as ERC721Abi } from '../abi/CraftERC721Token/abi'
import { client, chain, BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'

// TODO: Update with actual Factory addresses on Base Sepolia
const FACTORY_ADDRESS_ERC20 = import.meta.env.VITE_FACTORY_ADDRESS_ERC20
const FACTORY_ADDRESS_ERC721 = import.meta.env.VITE_FACTORY_ADDRESS_ERC721

interface CreateAssetModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export default function CreateAssetModal({ isOpen, onClose, onSuccess }: CreateAssetModalProps) {
    const [step, setStep] = useState(1)
    const [deployedAddress, setDeployedAddress] = useState('')

    // Form state
    const [name, setName] = useState('')
    const [type, setType] = useState<AssetType>('FUNGIBLE')
    const [imageUrl, setImageUrl] = useState('')
    const [ticker, setTicker] = useState('')
    const [initialSupply, setInitialSupply] = useState('')

    // Transaction state
    const [isSubmitting, setIsSubmitting] = useState(false)

    const { mutateAsync: sendAndConfirmTransaction, isPending } = useSendAndConfirmTransaction()
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null

    // Reset state when modal is opened/closed
    useEffect(() => {
        if (!isOpen) {
            // Slight delay to allow fade out animation if needed, or just reset immediately
            const timer = setTimeout(() => {
                setStep(1)
                setName('')
                setTicker('')
                setInitialSupply('')
                setImageUrl('')
                setIsSubmitting(false)
                setDeployedAddress('')
                // Default back to Fungible? or keep last choice? Let's reset.
                setType('FUNGIBLE')
            }, 300)
            return () => clearTimeout(timer)
        }
    }, [isOpen])

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            const contractAddress = type === 'FUNGIBLE' ? FACTORY_ADDRESS_ERC20 : FACTORY_ADDRESS_ERC721
            const abi = type === 'FUNGIBLE' ? ERC20Abi : ERC721Abi

            if (!contractAddress) {
                throw new Error(`${type === 'FUNGIBLE' ? 'ERC20' : 'ERC721'} Factory Address not configured`)
            }

            const contract = getContract({
                client,
                chain,
                address: contractAddress,
                abi: abi as any,
            })

            let transaction
            if (type === 'FUNGIBLE') {
                transaction = prepareContractCall({
                    contract,
                    method: "function mintERC20Token(uint256 _initialSupply, string _name, string _symbol)",
                    params: [parseEther(initialSupply || '0'), name, ticker],
                })
            } else {
                transaction = prepareContractCall({
                    contract,
                    method: "function mintERC721Token(string _name, string _symbol)",
                    params: [name, ticker],
                })
            }

            toast.loading('Transaction is being confirmed...', { id: 'tx-loading' })

            const receipt = await sendAndConfirmTransaction(transaction)

            // Find the TokenCrafted event for deployed contract address
            let tokenAddress = ''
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
                        tokenAddress = decoded.args.tokenContract
                        break
                    }
                } catch (e) {
                    // verify next log
                }
            }

            setDeployedAddress(tokenAddress)

            const payload: CreateAssetRequest = {
                name,
                type,
                image_url: imageUrl || (type === 'FUNGIBLE' ? `https://placehold.co/100x100/8b5cf6/ffffff?text=${ticker}` : ''),
                ticker,
                initial_supply: type === 'FUNGIBLE' ? initialSupply : undefined,
                collection_name: type === 'NFT' ? name : undefined,
                contract_address: tokenAddress || undefined
            }

            // Mocking the API call if backend is not reachable
            try {
                await axios.post(`${import.meta.env.VITE_API_URL}/api/merchant/${verifiedAddress}`, payload)
            } catch (err) {
                console.warn('Backend sync failed', err)
            }

            toast.dismiss('tx-loading')
            toast.success('Asset created successfully')
            onSuccess()

            // Move to Step 3
            setIsSubmitting(false)
            setStep(3)
        } catch (error: any) {
            console.error(error)
            toast.dismiss('tx-loading')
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

                <h2 className="text-2xl font-bold text-white mb-2">Create New Asset</h2>

                {/* Steps Indicator - Optional visual aid */}
                <div className="flex gap-2 mb-6 text-sm text-zinc-500">
                    <span className={step >= 1 ? "text-primary font-medium" : ""}>1. Type</span>
                    <span>→</span>
                    <span className={step >= 2 ? "text-primary font-medium" : ""}>2. Details</span>
                    <span>→</span>
                    <span className={step >= 3 ? "text-primary font-medium" : ""}>3. Done</span>
                </div>

                {step === 1 && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                        <p className="text-zinc-400 mb-2">Select the type of asset you want to create:</p>

                        <button
                            onClick={() => { setType('FUNGIBLE'); setStep(2); }}
                            className="flex items-center gap-4 p-4 border border-white/10 rounded-xl hover:bg-white/5 hover:border-primary/50 transition-all text-left bg-zinc-900/50"
                        >
                            <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400">
                                {/* Coin Icon */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8" /><path d="M12 16V8" /><path d="M16 12H8" /></svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">Fungible Token</h3>
                                <p className="text-sm text-zinc-400">Standard ERC20 tokens like USDC or PEPE.</p>
                            </div>
                        </button>

                        <button
                            onClick={() => { setType('NFT'); setStep(2); }}
                            className="flex items-center gap-4 p-4 border border-white/10 rounded-xl hover:bg-white/5 hover:border-primary/50 transition-all text-left bg-zinc-900/50"
                        >
                            <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400">
                                {/* Image Icon */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">NFT Collection</h3>
                                <p className="text-sm text-zinc-400">ERC721 collection for unique digital items.</p>
                            </div>
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5 animate-fade-in">
                        <div className="mb-1">
                            <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                                {type === 'FUNGIBLE' ? 'Fungible Token' : 'NFT Collection'}
                            </span>
                        </div>

                        {type === 'FUNGIBLE' ? (
                            /* FUNGIBLE FORM */
                            <div className="space-y-4">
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
                                        onChange={(e) => setTicker(e.target.value.toUpperCase())}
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
                                        value={initialSupply}
                                        onChange={(e) => setInitialSupply(e.target.value)}
                                        placeholder="e.g. 1000000"
                                        className="w-full px-4 py-3 bg-bg border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
                                    />
                                    <p className="text-xs text-zinc-500 pt-1">
                                        Asset owner can mint more tokens anytime or through x402 payment strategies..
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* NFT FORM */
                            <div className="space-y-4">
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
                                        onChange={(e) => setTicker(e.target.value.toUpperCase())}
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
                                    Asset owners can mint new NFTs to this collection anytime or through x402 payment strategies.
                                </p>
                            </div>
                        )}

                        <div className="flex gap-3 mt-4">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="px-4 py-3.5 text-base font-semibold text-zinc-400 hover:text-white transition-colors"
                                disabled={isSubmitting || isPending}
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting || isPending}
                                className="flex-1 py-3.5 text-base font-semibold text-white bg-primary rounded-xl transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isSubmitting || isPending ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        {isPending ? 'Confirming...' : 'Signing...'}
                                    </>
                                ) : (
                                    type === 'FUNGIBLE' ? 'Create Token' : 'Create Collection'
                                )}
                            </button>
                        </div>
                    </form>
                )}

                {step === 3 && (
                    <div className="flex flex-col items-center justify-center py-4 animate-fade-in text-center">
                        <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">Success!</h3>
                        <p className="text-zinc-400 mb-6">
                            Your {type === 'FUNGIBLE' ? 'Token' : 'Collection'} <strong>{name}</strong> has been created.
                        </p>

                        <div className="w-full bg-white/5 border border-white/10 rounded-xl p-4 mb-6 text-left">
                            <div className="text-sm text-zinc-500 mb-1">Deployed Contract Address</div>
                            <div className="font-mono text-white break-all">{deployedAddress || '0x...'}</div>
                        </div>

                        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-8">
                            <p className="text-sm text-primary font-medium">
                                Next Step: Use this token to create payment strategies in the Strategies Page.
                            </p>
                        </div>

                        <button
                            onClick={onClose}
                            className="w-full py-3.5 text-base font-semibold text-white bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10"
                        >
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
