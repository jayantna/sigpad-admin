import { useNavigate } from 'react-router-dom'

export default function Strategies() {
    const navigate = useNavigate()

    // TODO: Fetch strategies from API
    const strategies = []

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

            {strategies.length === 0 ? (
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
                    {/* Strategy list will go here */}
                </div>
            )}
        </div>
    )
}
