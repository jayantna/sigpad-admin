import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppKit } from '@reown/appkit/react'
import { useAccount } from 'wagmi'
import { baseSepolia } from '@reown/appkit/networks'
import { useVerification } from './context/VerificationContext'

function App() {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'success'>('idle')
  const navigate = useNavigate()
  const { login, verifiedAddress } = useVerification()

  const { isConnected, address, chainId } = useAccount()
  const { open } = useAppKit()

  useEffect(() => {
    if (verifiedAddress) {
      setStatus('success')
    } else {
      if (isConnected && address) {
        if (chainId === baseSepolia.id) {
          // Auto-login if connected and on correct network
          login(address)
        }
      } else {
        setStatus('idle')
      }
    }
  }, [verifiedAddress, isConnected, address, chainId, login])

  // Effect to force network switch if connected but wrong network
  useEffect(() => {
    if (isConnected && chainId !== baseSepolia.id) {
      // Optional: Auto-open network modal
      open({ view: 'Networks' })
    }
  }, [isConnected, chainId, open])


  const isWrongNetwork = isConnected && chainId !== baseSepolia.id

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="relative z-10 w-full max-w-md p-12 bg-surface/60 backdrop-blur-xl border border-white/5 rounded-3xl shadow-2xl text-center animate-fade-in mx-4">
        {status === 'success' && verifiedAddress ? (
          <div className="flex flex-col items-center gap-6 animate-fade-in">
            <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Connected</h2>
              <p className="text-zinc-400 text-sm">Welcome back, Admin</p>
            </div>
            <div className="w-full p-4 bg-black/40 rounded-xl border border-white/5 font-mono text-sm text-zinc-300 break-all select-all">
              {verifiedAddress}
            </div>
            <button
              type="button"
              className="w-full py-4 text-lg font-semibold text-white bg-primary rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40"
              onClick={() => navigate('/assets')}
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-6xl font-bold py-4 mb-2 bg-gradient-to-br from-white to-indigo-400 bg-clip-text text-transparent tracking-tighter">SigPad</h1>
            <p className="text-gray-400 mb-10 text-lg">Admin Login</p>

            <div className="flex flex-col gap-6">
              {isWrongNetwork ? (
                <button
                  onClick={() => {
                    console.log('Opening network modal...')
                    open({ view: 'Networks' }).catch((e) => console.error('Failed to open modal:', e))
                  }}
                  className="w-full py-4 text-lg font-semibold text-white bg-red-500/80 hover:bg-red-500 rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-red-500/40"
                >
                  Switch to Base Sepolia
                </button>
              ) : (
                <button
                  onClick={() => {
                    console.log('Opening wallet modal...')
                    open({ view: 'Connect' }).catch((e) => console.error('Failed to open modal:', e))
                  }}
                  className="w-full py-4 text-lg font-semibold text-white bg-primary rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40"
                >
                  Connect Wallet
                </button>
              )}

            </div>

            <div className="mt-4 text-xs text-gray-500">
              Supports MetaMask, WalletConnect, and more.
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default App
