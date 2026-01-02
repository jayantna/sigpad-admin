import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import type { Strategy, Rule, Condition, Action } from '../types/strategies'
import { toast } from 'sonner'
import type { Asset } from '../types/assets'

export default function StrategyBuilder() {
    const navigate = useNavigate()
    const { strategyId } = useParams()
    const account = useActiveAccount()
    const activeChain = useActiveWalletChain()
    const address = account?.address
    const chainId = activeChain?.id
    const verifiedAddress = address && chainId === BASE_SEPOLIA_CHAIN_ID ? address : null
    const [isLoadingAssets, setIsLoadingAssets] = useState(true)
    const [isLoadingStrategy, setIsLoadingStrategy] = useState(false)
    const [assets, setAssets] = useState<Asset[]>([])
    const [isSaving, setIsSaving] = useState(false)

    // Strategy State
    const [name, setName] = useState('')

    // We'll focus on a single rule for now as per the UI prompt, although the type supports multiple.
    const [rule, setRule] = useState<Rule>({
        trigger: 'PAYMENT_REQUEST',
        conditions: [],
        action: {
            type: 'DISCOUNT_PERCENT',
            value: 0
        }
    })

    // Fetch Assets
    useEffect(() => {
        if (!verifiedAddress) return

        const fetchAssets = async () => {
            setIsLoadingAssets(true)
            try {
                const url = `${import.meta.env.VITE_API_URL}/api/merchant/${verifiedAddress}`
                const res = await axios.get(url)
                if (res.data && res.data.contracts) {
                    setAssets(Object.values(res.data.contracts))
                }
            } catch (err) {
                console.error('Failed to fetch assets', err)
            } finally {
                setIsLoadingAssets(false)
            }
        }
        fetchAssets()
    }, [verifiedAddress])

    // Fetch Strategy if editing
    useEffect(() => {
        if (!verifiedAddress || !strategyId) return

        const fetchStrategy = async () => {
            setIsLoadingStrategy(true)
            try {
                // Fetch all strategies to find the one we need
                // Ideally this should be a single fetch endpoint
                const url = `${import.meta.env.VITE_API_URL}/api/merchant/strategies/${verifiedAddress}`
                const res = await axios.get(url)
                if (res.data) {
                    const strategies: Strategy[] = Array.isArray(res.data) ? res.data : (res.data.strategies || [])
                    const found = strategies.find(s => s.strategy_id === strategyId || s._id === strategyId)

                    if (found) {
                        setName(found.name)
                        if (found.rules && found.rules.length > 0) {
                            setRule(found.rules[0])
                        }
                    } else {
                        // Strategy not found, maybe redirect or show error
                        console.error('Strategy not found')
                        navigate('/strategies')
                    }
                }
            } catch (err) {
                console.error('Failed to fetch strategy', err)
            } finally {
                setIsLoadingStrategy(false)
            }
        }
        fetchStrategy()
    }, [verifiedAddress, strategyId, navigate])

    const handleSave = async () => {
        if (!name || !verifiedAddress) {
            toast.error('Please enter a strategy name')
            return
        }

        setIsSaving(true)
        try {
            const strategyPayload: Partial<Strategy> = {
                merchant_id: verifiedAddress,
                name,
                is_active: true,
                priority: 1,
                rules: [rule]
            }

            if (strategyId) {
                // Update
                const url = `${import.meta.env.VITE_API_URL}/api/merchant/strategies/${verifiedAddress}/${strategyId}`
                await axios.put(url, strategyPayload)
                toast.success('Strategy updated successfully')
            } else {
                // Create
                const url = `${import.meta.env.VITE_API_URL}/api/merchant/strategies/new/${verifiedAddress}`
                await axios.post(url, strategyPayload)
                toast.success('Strategy created successfully')
            }

            navigate('/strategies')
        } catch (err) {
            console.error('Failed to save strategy', err)
            toast.error('Failed to save strategy. Please try again.')
        } finally {
            setIsSaving(false)
        }
    }

    const addCondition = () => {
        setRule(prev => ({
            ...prev,
            conditions: [
                ...prev.conditions,
                { field: 'TOKEN_BALANCE', operator: 'GT', value: 0, asset_id: assets[0]?.contract_address || '' }
            ]
        }))
    }

    const removeCondition = (index: number) => {
        setRule(prev => ({
            ...prev,
            conditions: prev.conditions.filter((_, i) => i !== index)
        }))
    }

    const updateCondition = (index: number, field: keyof Condition, value: any) => {
        setRule(prev => {
            const newConditions = [...prev.conditions]
            newConditions[index] = { ...newConditions[index], [field]: value }
            return { ...prev, conditions: newConditions }
        })
    }

    const updateAction = (field: keyof Action, value: any) => {
        setRule(prev => ({
            ...prev,
            action: { ...prev.action, [field]: value }
        }))
    }

    if (isLoadingAssets || isLoadingStrategy) {
        return (
            <div className="container mx-auto px-4 py-8 animate-fade-in max-w-5xl flex items-center justify-center min-h-[50vh]">
                <div className="text-zinc-500">Loading Configuration...</div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 pt-28 pb-8 animate-fade-in max-w-5xl">
            {/* Header */}
            <div className="sticky top-24 z-40 bg-surface/80 backdrop-blur-md -mx-4 px-4 py-4 rounded-b-2xl mb-8 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/strategies')}
                        className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{strategyId ? 'Edit Strategy' : 'Create Strategy'}</h1>
                        <p className="text-zinc-500 text-sm">Define automated logic for your payments</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving || !name}
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-lg shadow-primary/20"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                    {isSaving ? 'Saving...' : (strategyId ? 'Update Strategy' : 'Save Strategy')}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Builder Area */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Strategy Name */}
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                        <label className="block text-xs uppercase tracking-wider text-zinc-500 mb-2">Strategy Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Gold Member Discount"
                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50"
                        />
                    </div>

                    {/* Trigger Block */}
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm relative overflow-hidden group">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500/50"></div>
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-4">When...</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs text-zinc-500">Event</label>
                                        <select
                                            value={rule.trigger}
                                            onChange={(e) => setRule({ ...rule, trigger: e.target.value as any })}
                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none"
                                        >
                                            <option value="PAYMENT_REQUEST">Payment Request</option>
                                            <option value="PAYMENT_SUCCESS">Payment Success</option>
                                            <option value="MANUAL_REDEEM">Redeem Button Clicked</option>
                                        </select>
                                    </div>
                                    {rule.trigger === 'MANUAL_REDEEM' && (
                                        <div className="space-y-2">
                                            <label className="text-xs text-zinc-500">Item ID (Optional)</label>
                                            <input
                                                type="text"
                                                value={rule.selection_id || ''}
                                                onChange={(e) => setRule({ ...rule, selection_id: e.target.value })}
                                                placeholder="e.g. item_latte"
                                                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500/50"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Conditions Block */}
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500/50"></div>
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>
                            </div>
                            <div className="flex-1 w-full">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-bold text-white">If...</h3>
                                    <button
                                        onClick={addCondition}
                                        className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-300 transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add Condition
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {rule.conditions.length === 0 && (
                                        <p className="text-sm text-zinc-500 italic">No conditions (Always apply)</p>
                                    )}
                                    {rule.conditions.map((condition, idx) => (
                                        <div key={idx} className="flex flex-col md:flex-row gap-2 items-start md:items-center bg-black/20 p-3 rounded-xl border border-white/5">
                                            <select
                                                value={condition.field}
                                                onChange={(e) => updateCondition(idx, 'field', e.target.value)}
                                                className="bg-transparent border-none text-zinc-300 text-sm focus:ring-0 cursor-pointer"
                                            >
                                                <option value="TOKEN_BALANCE">Token Balance</option>
                                                <option value="TX_HISTORY_COUNT">Tx History</option>
                                            </select>

                                            <select
                                                value={condition.operator}
                                                onChange={(e) => updateCondition(idx, 'operator', e.target.value)}
                                                className="bg-white/5 rounded-lg border-none text-zinc-300 text-sm w-24 px-2 py-1.5 focus:ring-0 cursor-pointer"
                                            >
                                                <option value="GT">&gt;</option>
                                                <option value="GTE">&gt;=</option>
                                                <option value="EQ">=</option>
                                                <option value="LT">&lt;</option>
                                                <option value="LTE">&lt;=</option>
                                            </select>

                                            {condition.field === 'TOKEN_BALANCE' && (
                                                <select
                                                    value={condition.asset_id}
                                                    onChange={(e) => updateCondition(idx, 'asset_id', e.target.value)}
                                                    className="flex-1 bg-white/5 rounded-lg border-none text-white text-sm px-3 py-1.5 focus:ring-0 w-full md:w-auto"
                                                >
                                                    <option value="" disabled>Select Asset</option>
                                                    {assets.map(asset => (
                                                        <option key={asset.contract_address} value={asset.contract_address}>
                                                            {asset.ticker} ({asset.name})
                                                        </option>
                                                    ))}
                                                </select>
                                            )}

                                            <input
                                                type="number"
                                                value={condition.value}
                                                onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                                                placeholder="Value"
                                                className="w-24 bg-white/5 rounded-lg border-none text-white text-sm px-3 py-1.5 focus:ring-0 placeholder-zinc-600"
                                            />

                                            <button
                                                onClick={() => removeCondition(idx)}
                                                className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors ml-auto"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Action Block */}
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500/50"></div>
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-4">Then...</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs text-zinc-500">Action Type</label>
                                        <select
                                            value={rule.action.type}
                                            onChange={(e) => setRule({
                                                ...rule,
                                                action: { ...rule.action, type: e.target.value as any }
                                            })}
                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none"
                                        >
                                            <option value="DISCOUNT_PERCENT">Give Discount %</option>
                                            <option value="MINT_ASSET">Mint Asset</option>
                                            <option value="BURN_AND_DISCOUNT">Burn & Discount</option>
                                        </select>
                                    </div>

                                    {rule.action.type === 'DISCOUNT_PERCENT' && (
                                        <div className="space-y-2">
                                            <label className="text-xs text-zinc-500">Percentage</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={rule.action.value || ''}
                                                    onChange={(e) => updateAction('value', parseFloat(e.target.value))}
                                                    placeholder="10"
                                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 pl-4 pr-8"
                                                />
                                                <span className="absolute right-4 top-3 text-zinc-500">%</span>
                                            </div>
                                        </div>
                                    )}

                                    {rule.action.type === 'MINT_ASSET' && (
                                        <>
                                            <div className="space-y-2">
                                                <label className="text-xs text-zinc-500">Asset to Mint</label>
                                                <select
                                                    value={rule.action.asset_id || ''}
                                                    onChange={(e) => updateAction('asset_id', e.target.value)}
                                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                                >
                                                    <option value="" disabled>Select Asset</option>
                                                    {assets.map(asset => (
                                                        <option key={asset.contract_address} value={asset.contract_address}>
                                                            {asset.ticker}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs text-zinc-500">Amount</label>
                                                <input
                                                    type="number"
                                                    value={rule.action.amount || ''}
                                                    onChange={(e) => updateAction('amount', parseFloat(e.target.value))}
                                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Sidebar / Preview */}
                <div className="space-y-6">
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">JSON Preview</h3>
                        <div className="bg-black/40 rounded-xl p-4 overflow-x-auto border border-white/5">
                            <pre className="text-xs font-mono text-zinc-300">
                                {JSON.stringify({
                                    name,
                                    merchant_id: verifiedAddress,
                                    rules: [rule]
                                }, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
