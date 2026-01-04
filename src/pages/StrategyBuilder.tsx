import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useActiveAccount, useActiveWalletChain } from 'thirdweb/react'
import { BASE_SEPOLIA_CHAIN_ID } from '../lib/thirdweb'
import type { Strategy, Rule, Condition, Action } from '../types/strategies'
import { toast } from 'sonner'
import type { Asset } from '../types/assets'

const DEFAULT_RULE: Rule = {
    trigger: 'PAYMENT_REQUEST',
    conditions: [],
    action: {
        type: 'DISCOUNT_PERCENT',
        value: 0
    }
}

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
    const [rules, setRules] = useState<Rule[]>([DEFAULT_RULE])

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingRuleIndex, setEditingRuleIndex] = useState<number | null>(null)
    const [currentRule, setCurrentRule] = useState<Rule>(DEFAULT_RULE)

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
                const url = `${import.meta.env.VITE_API_URL}/api/merchant/strategies/${verifiedAddress}`
                const res = await axios.get(url)
                if (res.data) {
                    const strategies: Strategy[] = Array.isArray(res.data) ? res.data : (res.data.strategies || [])
                    const found = strategies.find(s => s.strategy_id === strategyId || s._id === strategyId)

                    if (found) {
                        setName(found.name)
                        if (found.rules && found.rules.length > 0) {
                            setRules(found.rules)
                        } else {
                            // Default to one rule if none exist
                            setRules([DEFAULT_RULE])
                        }
                    } else {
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

    const handleSaveStrategy = async () => {
        if (!name || !verifiedAddress) {
            toast.error('Please enter a strategy name')
            return
        }

        if (rules.length === 0) {
            toast.error('Please add at least one rule')
            return
        }

        setIsSaving(true)
        try {
            const strategyPayload: Partial<Strategy> = {
                merchant_id: verifiedAddress,
                name,
                rules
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

    // --- Rule Management ---

    const openNewRuleModal = () => {
        // Default to a secondary rule type (Success) since first must be Request
        setCurrentRule({
            trigger: 'PAYMENT_SUCCESS',
            conditions: [],
            action: {
                type: 'MINT_ASSET',
                amount: 1
            }
        })
        setEditingRuleIndex(null)
        setIsModalOpen(true)
    }

    const openEditRuleModal = (index: number) => {
        setCurrentRule(JSON.parse(JSON.stringify(rules[index]))) // Deep copy
        setEditingRuleIndex(index)
        setIsModalOpen(true)
    }

    const deleteRule = (index: number) => {
        const newRules = [...rules]
        newRules.splice(index, 1)
        setRules(newRules)
    }

    const saveRuleFromModal = () => {
        if (editingRuleIndex !== null) {
            // Update existing
            const newRules = [...rules]
            newRules[editingRuleIndex] = currentRule
            setRules(newRules)
        } else {
            // Add new
            setRules([...rules, currentRule])
        }
        setIsModalOpen(false)
    }

    // --- Rule Editor Logic (inside Modal) ---

    const addCondition = () => {
        setCurrentRule(prev => ({
            ...prev,
            conditions: [
                ...prev.conditions,
                { field: 'TOKEN_BALANCE', operator: 'GT', value: 0, asset_id: assets[0]?.contract_address || '' }
            ]
        }))
    }

    const removeCondition = (index: number) => {
        setCurrentRule(prev => ({
            ...prev,
            conditions: prev.conditions.filter((_, i) => i !== index)
        }))
    }

    const updateCondition = (index: number, field: keyof Condition, value: any) => {
        setCurrentRule(prev => {
            const newConditions = [...prev.conditions]
            newConditions[index] = { ...newConditions[index], [field]: value }
            return { ...prev, conditions: newConditions }
        })
    }

    const updateAction = (field: keyof Action, value: any) => {
        setCurrentRule(prev => ({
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
            <div className="sticky top-24 z-30 bg-surface/80 backdrop-blur-md -mx-4 px-4 py-4 rounded-b-2xl mb-8 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/strategies')}
                        className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{strategyId ? 'Edit Strategy' : 'Create Strategy'}</h1>
                        <p className="text-zinc-500 text-sm">Define automated logic chain</p>
                    </div>
                </div>
                <button
                    onClick={handleSaveStrategy}
                    disabled={isSaving || !name}
                    className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-lg shadow-primary/20"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                    {isSaving ? 'Saving...' : (strategyId ? 'Update Strategy' : 'Save Strategy')}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Builder Area - The Canvas */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Section A: Global Settings */}
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                        <h2 className="text-lg font-bold text-white mb-4">Global Settings</h2>
                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-wider text-zinc-500">Strategy Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Gold Member Loyalty"
                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-primary/50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section B: The Rule Stream */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white">Rule Chain</h2>
                            <span className="text-xs text-zinc-500">{rules.length} Rules configured</span>
                        </div>

                        <div className="space-y-4 relative">
                            {/* Dotted Line Connector */}
                            {rules.length > 1 && (
                                <div className="absolute left-[2.25rem] top-8 bottom-8 w-0.5 border-l-2 border-dashed border-white/10 -z-10"></div>
                            )}

                            {rules.map((r, idx) => (
                                <div key={idx} className="bg-surface/50 border border-white/5 hover:border-white/10 rounded-2xl p-5 backdrop-blur-sm transition-all group relative">
                                    <div className="flex items-start gap-4">
                                        {/* Icon based on Trigger */}
                                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${r.trigger === 'PAYMENT_SUCCESS' ? 'bg-green-500/10 text-green-500' : r.trigger === 'PAYMENT_REQUEST' ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-500'}`}>
                                            {r.trigger === 'PAYMENT_SUCCESS' ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                                            ) : r.trigger === 'PAYMENT_REQUEST' ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${r.trigger === 'PAYMENT_SUCCESS' ? 'bg-green-500/20 text-green-400' : r.trigger === 'PAYMENT_REQUEST' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                    {r.trigger.replace('_', ' ')}
                                                </span>
                                                <span className="text-zinc-500 text-xs flex items-center gap-1">
                                                    Logic Block #{idx + 1}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                                <div>
                                                    <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">Conditions</p>
                                                    {r.conditions.length === 0 ? (
                                                        <p className="text-sm text-zinc-300">Always Applies</p>
                                                    ) : (
                                                        <ul className="text-sm text-zinc-300 space-y-1">
                                                            {r.conditions.map((c, i) => (
                                                                <li key={i} className="flex items-center gap-1.5 truncate">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                                                    {c.field === 'TOKEN_BALANCE' ? 'Token Bal' : c.field} {c.operator} {c.value}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">Action</p>
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-semibold text-white">
                                                            {r.action.type === 'DISCOUNT_PERCENT' && `Discount ${r.action.value}%`}
                                                            {r.action.type === 'MINT_ASSET' && `Mint ${r.action.amount} Token(s)`}
                                                            {r.action.type === 'BURN_ASSET' && `Burn ${r.action.burn_amount || 0} Token(s)`}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => openEditRuleModal(idx)}
                                                className="p-2 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-lg transition-colors"
                                                title="Edit Rule"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                            </button>
                                            {idx !== 0 && (
                                                <button
                                                    onClick={() => deleteRule(idx)}
                                                    className="p-2 bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 rounded-lg transition-colors"
                                                    title="Delete Rule"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Rule Button */}
                        <button
                            onClick={openNewRuleModal}
                            className="w-full mt-4 py-4 border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-white/5 rounded-2xl flex items-center justify-center gap-2 text-zinc-500 hover:text-primary transition-all group"
                        >
                            <div className="w-8 h-8 rounded-full bg-white/5 group-hover:bg-primary/20 flex items-center justify-center text-zinc-400 group-hover:text-primary transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            </div>
                            <span className="font-semibold">Add New Rule</span>
                        </button>
                    </div>

                </div>

                {/* Sidebar / Preview */}
                <div className="space-y-6">
                    <div className="bg-surface/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm sticky top-32">
                        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4">Configuration Preview</h3>
                        <div className="bg-black/40 rounded-xl p-4 overflow-x-auto border border-white/5 max-h-[60vh] overflow-y-auto custom-scrollbar">
                            <pre className="text-xs font-mono text-zinc-300">
                                {JSON.stringify({
                                    name,
                                    merchant_id: verifiedAddress,
                                    rules: rules
                                }, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal for Rule Editing */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-surface border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-zinc-900/50">
                            <div>
                                <h2 className="text-xl font-bold text-white">
                                    {editingRuleIndex !== null ? 'Edit Rule' : 'Add New Rule'}
                                </h2>
                                <p className="text-sm text-zinc-500">Configure trigger, conditions, and actions.</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 text-zinc-500 hover:text-white transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        {/* Modal Body - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">

                            {/* Trigger Block */}
                            <div className="relative group">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-base font-bold text-white mb-2">1. Trigger (When...)</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs text-zinc-500">Event</label>
                                                <select
                                                    value={currentRule.trigger}
                                                    onChange={(e) => setCurrentRule({ ...currentRule, trigger: e.target.value as any })}
                                                    disabled={editingRuleIndex === 0}
                                                    className={`w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none ${editingRuleIndex === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                >
                                                    {editingRuleIndex === 0 ? (
                                                        <option value="PAYMENT_REQUEST">Payment Request (Quote)</option>
                                                    ) : (
                                                        <>
                                                            <option value="PAYMENT_SUCCESS">Payment Success (Reward)</option>
                                                            <option value="MANUAL_REDEEM">Redeem Button Clicked</option>
                                                        </>
                                                    )}
                                                </select>
                                                <p className="text-[10px] text-zinc-500">
                                                    {currentRule.trigger === 'PAYMENT_REQUEST' && 'Primary Rule: Runs when a user requests a payment quote.'}
                                                    {currentRule.trigger === 'PAYMENT_SUCCESS' && 'Runs after payment is confirmed. Good for minting tokens.'}
                                                </p>
                                            </div>
                                            {currentRule.trigger === 'MANUAL_REDEEM' && (
                                                <div className="space-y-1">
                                                    <label className="text-xs text-zinc-500">Item ID</label>
                                                    <input
                                                        type="text"
                                                        value={currentRule.selection_id || ''}
                                                        onChange={(e) => setCurrentRule({ ...currentRule, selection_id: e.target.value })}
                                                        placeholder="e.g. item_latte"
                                                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-blue-500/50"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-white/5 w-full"></div>

                            {/* Conditions Block */}
                            <div className="relative">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15"></line><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M18 9a9 9 0 0 1-9 9"></path></svg>
                                    </div>
                                    <div className="flex-1 w-full">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-base font-bold text-white">2. Conditions (If...)</h3>
                                            <button
                                                onClick={addCondition}
                                                className="text-xs flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-300 transition-colors"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {currentRule.conditions.length === 0 && (
                                                <p className="text-sm text-zinc-500 italic p-4 bg-black/20 rounded-xl border border-white/5 border-dashed text-center">
                                                    No conditions set. This rule will always apply when triggered.
                                                </p>
                                            )}
                                            {currentRule.conditions.map((condition, idx) => (
                                                <div key={idx} className="flex flex-col md:flex-row gap-2 items-start md:items-center bg-black/20 p-3 rounded-xl border border-white/5">
                                                    <select
                                                        value={condition.field}
                                                        onChange={(e) => updateCondition(idx, 'field', e.target.value)}
                                                        className="bg-transparent border-none text-zinc-300 text-sm focus:ring-0 cursor-pointer p-0"
                                                    >
                                                        <option value="TOKEN_BALANCE">Token Balance</option>
                                                        <option value="TX_HISTORY_COUNT">Tx History</option>
                                                        {/* <option value="CORE_THEME">User Theme</option> */}
                                                    </select>

                                                    <select
                                                        value={condition.operator}
                                                        onChange={(e) => updateCondition(idx, 'operator', e.target.value)}
                                                        className="bg-white/5 rounded-lg border-none text-zinc-300 text-sm w-full md:w-20 px-2 py-1.5 focus:ring-0 cursor-pointer"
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
                                                            className="flex-1 bg-white/5 rounded-lg border-none text-white text-sm px-3 py-1.5 focus:ring-0 w-full"
                                                        >
                                                            <option value="" disabled>Select Asset</option>
                                                            {assets.map(asset => (
                                                                <option key={asset.contract_address} value={asset.contract_address}>
                                                                    {asset.ticker}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}

                                                    <input
                                                        type="number"
                                                        value={condition.value}
                                                        onChange={(e) => updateCondition(idx, 'value', e.target.value)}
                                                        placeholder="Value"
                                                        className="w-full md:w-24 bg-white/5 rounded-lg border-none text-white text-sm px-3 py-1.5 focus:ring-0 placeholder-zinc-600"
                                                    />

                                                    <button
                                                        onClick={() => removeCondition(idx)}
                                                        className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors ml-auto"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-white/5 w-full"></div>

                            {/* Action Block */}
                            <div className="relative">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 shrink-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-base font-bold text-white mb-2">3. Action (Then...)</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <label className="text-xs text-zinc-500">Action Type</label>
                                                <select
                                                    value={currentRule.action.type}
                                                    onChange={(e) => setCurrentRule({
                                                        ...currentRule,
                                                        action: { ...currentRule.action, type: e.target.value as any }
                                                    })}
                                                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 appearance-none"
                                                >
                                                    <option value="DISCOUNT_PERCENT">Give Discount %</option>
                                                    <option value="MINT_ASSET">Mint Asset</option>
                                                    <option value="BURN_ASSET">Burn Asset</option>
                                                </select>
                                            </div>

                                            {currentRule.action.type === 'DISCOUNT_PERCENT' && (
                                                <div className="space-y-1">
                                                    <label className="text-xs text-zinc-500">Percentage</label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={currentRule.action.value || ''}
                                                            onChange={(e) => updateAction('value', parseFloat(e.target.value))}
                                                            placeholder="10"
                                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500/50 pl-4 pr-8"
                                                        />
                                                        <span className="absolute right-4 top-3 text-zinc-500">%</span>
                                                    </div>
                                                </div>
                                            )}

                                            {currentRule.action.type === 'MINT_ASSET' && (
                                                <>
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-zinc-500">Asset to Mint</label>
                                                        <select
                                                            value={currentRule.action.asset_id || ''}
                                                            onChange={(e) => {
                                                                const selectedId = e.target.value
                                                                const asset = assets.find(a => a.contract_address === selectedId)
                                                                console.log('Selected Mint Asset:', asset)

                                                                // Default to ERC20 if type is FUNGIBLE or missing/unknown, unless explicitly NFT
                                                                // But checking user report saying NFT gets ERC20, implies it might be getting FUNGIBLE type?
                                                                // Let's invert the check to be explicit about NFT
                                                                const assetType = asset?.type?.toUpperCase() === 'NFT' ? 'ERC721' : 'ERC20'
                                                                console.log('Calculated Type:', assetType)

                                                                setCurrentRule(prev => ({
                                                                    ...prev,
                                                                    action: {
                                                                        ...prev.action,
                                                                        asset_id: selectedId,
                                                                        token_type: assetType,
                                                                        image_url: asset?.image_url
                                                                    }
                                                                }))
                                                            }}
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
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-zinc-500">Amount</label>
                                                        <input
                                                            type="number"
                                                            value={currentRule.action.amount || ''}
                                                            onChange={(e) => updateAction('amount', parseFloat(e.target.value))}
                                                            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50"
                                                        />
                                                    </div>
                                                </>
                                            )}

                                            {currentRule.action.type === 'BURN_ASSET' && (
                                                <>
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-zinc-500">Asset to Burn</label>
                                                        <select
                                                            value={currentRule.action.burn_asset_id || ''}
                                                            onChange={(e) => {
                                                                const selectedId = e.target.value
                                                                const asset = assets.find(a => a.contract_address === selectedId)
                                                                console.log('Selected Burn Asset:', asset)
                                                                const assetType = asset?.type?.toUpperCase() === 'NFT' ? 'ERC721' : 'ERC20'
                                                                console.log('Calculated Type:', assetType)

                                                                setCurrentRule(prev => ({
                                                                    ...prev,
                                                                    action: {
                                                                        ...prev.action,
                                                                        burn_asset_id: selectedId,
                                                                        token_type: assetType,
                                                                        image_url: asset?.image_url
                                                                    }
                                                                }))
                                                            }}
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
                                                    <div className="space-y-1">
                                                        <label className="text-xs text-zinc-500">Amount</label>
                                                        <input
                                                            type="number"
                                                            value={currentRule.action.burn_amount || ''}
                                                            onChange={(e) => updateAction('burn_amount', parseFloat(e.target.value))}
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

                        {/* Modal Footer */}
                        <div className="p-6 border-t border-white/10 flex items-center justify-end gap-3 bg-zinc-900/50">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-5 py-2.5 text-zinc-400 hover:text-white transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={saveRuleFromModal}
                                className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg shadow-primary/20 transition-all font-medium"
                            >
                                {editingRuleIndex !== null ? 'Save Changes' : 'Add Rule'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
