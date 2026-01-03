import { useState, useEffect } from 'react'
import { useActiveAccount, useActiveWalletChain, useSendAndConfirmTransaction } from 'thirdweb/react'
import { prepareContractCall, getContract, readContract } from 'thirdweb'
import { formatUnits, parseUnits } from 'viem'
import axios from 'axios'
import { toast } from 'sonner'
import { client, chain, BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import type { Asset } from '../types/assets'
import customTokens from '../data/customTokens.json'

// Standard ERC20 Transfer ABI for ad-hoc interaction if needed, 
// though thirdweb handles this well with just method signatures.

export default function AssetManagement() {
    const [mintedAssets, setMintedAssets] = useState<Asset[]>([])
    const [isLoading, setIsLoading] = useState(true)

    // Current selection for the "Terminal"
    // Can be a full Asset object (from the list) or just a raw address (from input)
    const [selectedAsset, setSelectedAsset] = useState<Partial<Asset> | null>(null)
    const [contractAddressInput, setContractAddressInput] = useState('')

    // Withdrawal Form
    const [recipientAddress, setRecipientAddress] = useState('')
    const [amount, setAmount] = useState('')
    const [tokenId, setTokenId] = useState('') // relevant for NFTs
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [balance, setBalance] = useState<string>('0')
    const [tokenDecimals, setTokenDecimals] = useState<number>(18)
    const [assetType, setAssetType] = useState<'FUNGIBLE' | 'NFT'>('FUNGIBLE') // Default to Fungible for manual entry

    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const { mutateAsync: sendAndConfirmTransaction } = useSendAndConfirmTransaction()

    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null

    const fetchMintedAssets = async () => {
        if (!verifiedAddress) return
        setIsLoading(true)
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/merchant/${verifiedAddress}`)
            if (res.data && res.data.contracts) {
                const assetsArray: Asset[] = Object.values(res.data.contracts).map((asset: any) => ({
                    ...asset,
                    id: asset.contract_address,
                }))
                setMintedAssets(assetsArray)
            } else {
                setMintedAssets([])
            }
        } catch (error) {
            console.error('Failed to fetch assets', error)
            // Don't toast error here to avoid annoyance if API is down, just show empty
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchMintedAssets()
    }, [verifiedAddress])

    // Load custom tokens into a usable format if needed, 
    // but for now we render them in a separate list or mixed.

    // Effect to update balance when selectedAsset or contractAddressInput changes
    useEffect(() => {
        const fetchBalance = async () => {
            // Priority: selectedAsset -> contractAddressInput
            const targetAddress = selectedAsset?.contract_address || contractAddressInput
            if (!targetAddress || !verifiedAddress || !targetAddress.startsWith('0x') || targetAddress.length !== 42) {
                setBalance('0')
                return
            }

            try {
                const contract = getContract({
                    client,
                    chain,
                    address: targetAddress,
                })

                // Determine type 
                const isNft = selectedAsset?.type === 'NFT' || assetType === 'NFT'

                if (!isNft) {
                    // ERC20
                    let decimals = 18
                    if ((selectedAsset as any)?.decimals) {
                        decimals = (selectedAsset as any).decimals
                    } else {
                        try {
                            const dec = await readContract({
                                contract,
                                method: "function decimals() view returns (uint8)",
                                params: []
                            })
                            decimals = Number(dec)
                        } catch (e) {
                            console.warn("Could not fetch decimals, defaulting to 18", e)
                        }
                    }
                    setTokenDecimals(decimals)

                    const result = await readContract({
                        contract,
                        method: "function balanceOf(address) view returns (uint256)",
                        params: [verifiedAddress]
                    })
                    setBalance(formatUnits(result, decimals))
                } else {
                    // ERC721
                    const result = await readContract({
                        contract,
                        method: "function balanceOf(address) view returns (uint256)",
                        params: [verifiedAddress]
                    })
                    setBalance(result.toString())
                }
            } catch (e) {
                console.error("Error fetching balance", e)
                setBalance('0')
            }
        }

        fetchBalance()
        // Poll every 10s? No, just on change.
    }, [selectedAsset, contractAddressInput, verifiedAddress, assetType])

    // Handler when selecting an asset from lists
    const handleSelectAsset = (asset: Partial<Asset>) => {
        setSelectedAsset(asset)
        setContractAddressInput(asset.contract_address || '')
        setAssetType(asset.type || 'FUNGIBLE')
        setAmount('')
        setTokenId('')
    }

    const handleWithdraw = async (e: React.FormEvent) => {
        e.preventDefault()
        const targetAddress = selectedAsset?.contract_address || contractAddressInput

        if (!targetAddress || !address) {
            toast.error("Please select an asset or enter a contract address")
            return
        }

        setIsSubmitting(true)
        try {
            const contract = getContract({
                client,
                chain,
                address: targetAddress,
            })

            let transaction;
            const isNft = selectedAsset?.type === 'NFT' || assetType === 'NFT'

            if (!isNft) {
                if (!amount) throw new Error("Amount is required")
                transaction = prepareContractCall({
                    contract,
                    method: "function transfer(address to, uint256 amount)",
                    params: [recipientAddress, parseUnits(amount, tokenDecimals)]
                })
            } else {
                if (!tokenId) throw new Error("Token ID is required")
                transaction = prepareContractCall({
                    contract,
                    method: "function safeTransferFrom(address from, address to, uint256 tokenId)",
                    params: [address, recipientAddress, BigInt(tokenId)]
                })
            }

            toast.loading("Processing withdrawal...", { id: 'withdraw' })
            await sendAndConfirmTransaction(transaction)
            toast.dismiss('withdraw')
            toast.success("Withdrawal successful!")

            // cleanup
            setAmount('')
            setTokenId('')
        } catch (error: any) {
            console.error(error)
            toast.dismiss('withdraw')
            toast.error(error.message || "Withdrawal failed")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="w-full max-w-7xl px-4 md:px-8 pt-28 pb-12 mx-auto animate-fade-in">
            <div className="mb-10">
                <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Transfer & Withdraw</h1>
                <p className="text-lg text-zinc-400">Manage assets across your minted collections and custom tokens.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* LEFT COLUMN: Asset Library (Minted & Configured) */}
                <div className="lg:col-span-7 space-y-8">

                    {/* Configured/Custom Tokens */}
                    <div className="bg-surface/30 border border-white/5 rounded-3xl p-6">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Common Tokens
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {customTokens.map((token: any) => (
                                <button
                                    key={token.contract_address}
                                    onClick={() => handleSelectAsset(token)}
                                    className={`relative flex items-center gap-4 p-4 rounded-xl border transition-all text-left group
                                        ${selectedAsset?.contract_address === token.contract_address
                                            ? 'bg-primary/10 border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.1)]'
                                            : 'bg-surface/50 border-white/5 hover:bg-white/5 hover:border-white/10'
                                        }`}
                                >
                                    <img src={token.image_url} alt={token.name} className="w-10 h-10 rounded-full object-cover bg-white/5" />
                                    <div>
                                        <div className="font-bold text-white">{token.name}</div>
                                        <div className="text-xs text-zinc-400 font-mono">{token.ticker}</div>
                                    </div>
                                    {selectedAsset?.contract_address === token.contract_address && (
                                        <div className="absolute top-4 right-4 text-primary">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Minted Assets */}
                    <div className="bg-surface/30 border border-white/5 rounded-3xl p-6 min-h-[300px]">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Your Minted Assets
                        </h3>

                        {isLoading ? (
                            <div className="flex items-center justify-center h-40">
                                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
                            </div>
                        ) : mintedAssets.length === 0 ? (
                            <div className="text-center py-10 text-zinc-500">
                                You haven't minted any assets yet.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {mintedAssets.map(asset => (
                                    <button
                                        key={asset.contract_address}
                                        onClick={() => handleSelectAsset(asset)}
                                        className={`relative flex items-center gap-4 p-4 rounded-xl border transition-all text-left group
                                            ${selectedAsset?.contract_address === asset.contract_address
                                                ? 'bg-primary/10 border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.1)]'
                                                : 'bg-surface/50 border-white/5 hover:bg-white/5 hover:border-white/10'
                                            }`}
                                    >
                                        {asset.type === 'FUNGIBLE' ? (
                                            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 text-primary font-bold text-xs">
                                                {asset.ticker.slice(0, 3)}
                                            </div>
                                        ) : (
                                            <img src={asset.image_url} alt={asset.name} className="w-10 h-10 rounded-lg object-cover bg-white/5" />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-white truncate">{asset.name}</div>
                                            <div className="text-xs text-zinc-400 font-mono truncate">{asset.contract_address}</div>
                                        </div>
                                        {selectedAsset?.contract_address === asset.contract_address && (
                                            <div className="absolute top-4 right-4 text-primary">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Withdrawal Terminal */}
                <div className="lg:col-span-5">
                    <div className="sticky top-28 bg-surface border border-white/10 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white">Initialise Transfer</h2>
                            <div className="px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-zinc-400 border border-white/5">
                                Base Sepolia
                            </div>
                        </div>

                        <form onSubmit={handleWithdraw} className="space-y-6">
                            {/* Asset Selection / Manual Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300 ml-1">Asset Contract</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={contractAddressInput}
                                        onChange={(e) => {
                                            setContractAddressInput(e.target.value)
                                            // Handle manual change: unselect specific asset object if address changes
                                            if (selectedAsset?.contract_address !== e.target.value) {
                                                setSelectedAsset({ contract_address: e.target.value })
                                            }
                                        }}
                                        placeholder="0x..."
                                        className="w-full pl-4 pr-10 py-4 bg-black/20 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 transition-all font-mono text-sm"
                                    />
                                    {contractAddressInput && (
                                        <div className="absolute top-1/2 -translate-y-1/2 right-3">
                                            {selectedAsset?.type === 'NFT' || assetType === 'NFT' ? (
                                                <span className="text-[10px] font-bold bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded border border-purple-500/30">NFT</span>
                                            ) : (
                                                <span className="text-[10px] font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30">ERC20</span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Asset Type Toggle for Manual Input */}
                                {!selectedAsset?.ticker && contractAddressInput.length > 10 && (
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            type="button"
                                            onClick={() => setAssetType('FUNGIBLE')}
                                            className={`flex-1 py-1 text-xs rounded border ${assetType === 'FUNGIBLE' ? 'bg-white/10 border-white/20 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                                        >
                                            Fungible
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setAssetType('NFT')}
                                            className={`flex-1 py-1 text-xs rounded border ${assetType === 'NFT' ? 'bg-white/10 border-white/20 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
                                        >
                                            NFT
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Balance Display */}
                            <div className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                                <span className="text-sm text-zinc-400">Available Balance</span>
                                <span className="text-lg font-bold text-white font-mono">{balance}</span>
                            </div>

                            {/* Recipient */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-zinc-300 ml-1">Recipient Address</label>
                                <input
                                    required
                                    type="text"
                                    value={recipientAddress}
                                    onChange={(e) => setRecipientAddress(e.target.value)}
                                    placeholder="0x..."
                                    className="w-full px-4 py-4 bg-black/20 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 transition-all font-mono text-sm"
                                />
                            </div>

                            {/* Amount / TokenID */}
                            {(selectedAsset?.type === 'NFT' || assetType === 'NFT') ? (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-300 ml-1">Token ID</label>
                                    <input
                                        required
                                        type="number"
                                        value={tokenId}
                                        onChange={(e) => setTokenId(e.target.value)}
                                        placeholder="e.g. 1"
                                        className="w-full px-4 py-4 bg-black/20 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 transition-all font-mono text-sm"
                                    />
                                    <p className="text-xs text-zinc-500 ml-1">The unique ID of the NFT you wish to transfer.</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-300 ml-1">Amount</label>
                                    <div className="relative">
                                        <input
                                            required
                                            type="number"
                                            step="0.000000000000000001"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full px-4 py-4 bg-black/20 border border-white/10 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50 transition-all font-mono text-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setAmount(balance)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-wider"
                                        >
                                            Max
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Action Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting || !contractAddressInput || !recipientAddress}
                                className="w-full py-4 text-lg font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        <span>Confirming in Wallet...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Send Assets</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
