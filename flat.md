# Contents of . source tree

## README

```markdown
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

```

## File: tsconfig.node.json

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}

```

## File: index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SigPad</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

```

## File: tsconfig.app.json

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "types": ["vite/client"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}

```

## File: package.json

```json
{
  "name": "sigpad",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "@reown/appkit": "^1.8.15",
    "@reown/appkit-adapter-wagmi": "^1.8.15",
    "@tailwindcss/vite": "^4.1.18",
    "@tanstack/react-query": "^5.90.12",
    "react": "^19.2.0",
    "react-dom": "^19.2.0",
    "react-router-dom": "^7.11.0",
    "sonner": "^2.0.7",
    "viem": "^2.43.3",
    "wagmi": "^3.1.3"
  },
  "devDependencies": {
    "@eslint/js": "^9.39.1",
    "@types/node": "^24.10.1",
    "@types/react": "^19.2.5",
    "@types/react-dom": "^19.2.3",
    "@vitejs/plugin-react": "^5.1.1",
    "autoprefixer": "^10.4.23",
    "eslint": "^9.39.1",
    "eslint-plugin-react-hooks": "^7.0.1",
    "eslint-plugin-react-refresh": "^0.4.24",
    "globals": "^16.5.0",
    "postcss": "^8.5.6",
    "tailwindcss": "^4.1.18",
    "typescript": "~5.9.3",
    "typescript-eslint": "^8.46.4",
    "vite": "^7.2.4"
  }
}

```

## File: tsconfig.json

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}

```

## File: eslint.config.js

```javascript
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
])

```

## File: vite.config.ts

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
        tailwindcss(),
  ],
})

```

## File: src/App.tsx

```tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createWalletClient, custom } from 'viem'
import { useAppKit, useAppKitState, useAppKitAccount, useDisconnect, useAppKitProvider } from '@reown/appkit/react'
import { useVerification } from './context/VerificationContext'

function App() {
  const [addressInput, setAddressInput] = useState('')
  const [status, setStatus] = useState<'idle' | 'connecting' | 'signing' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()
  const { login } = useVerification()

  const { address, isConnected } = useAppKitAccount()
  const { disconnect } = useDisconnect()
  const { walletProvider } = useAppKitProvider('eip155')
  const { open } = useAppKit()
  const { open: isModalOpen } = useAppKitState()

  useEffect(() => {
    const verifiedAddress = localStorage.getItem('sigpad_verified_address')
    if (verifiedAddress) {
      setAddressInput(verifiedAddress)
      setStatus('success')
    }
  }, [])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!addressInput) return

    setStatus('connecting')
    setErrorMessage('')

    try {
      if (!isConnected || (address && address.toLowerCase() !== addressInput.toLowerCase())) {
        await open({ view: 'Connect' })
      }
    } catch (err) {
      console.error(err)
      setStatus('error')
      setErrorMessage('Failed to connect wallet.')
    }
  }

  // Watch for modal close events to reset stuck state
  useEffect(() => {
    let timeout: NodeJS.Timeout
    // If we're stuck in 'connecting' but the modal is closed and we aren't connected, reset to idle.
    // We add a delay to avoid race conditions where modal closes just before isConnected becomes true.
    if (status === 'connecting' && !isModalOpen && !isConnected) {
      timeout = setTimeout(() => {
        setStatus('idle')
      }, 1500) // Wait 1.5s to be safe
    }
    return () => clearTimeout(timeout)
  }, [status, isModalOpen, isConnected])

  useEffect(() => {
    const verifyAndSign = async () => {
      if (status === 'connecting' && isConnected && address) {
        // Check if connected address matches input
        if (address.toLowerCase() !== addressInput.toLowerCase()) {
          setStatus('error')
          setErrorMessage(`Connected account (${address.slice(0, 6)}...${address.slice(-4)}) does not match entered address. Please connect the correct wallet.`)
          disconnect()
          return
        }

        // Proceed to sign
        try {
          setStatus('signing')
          const message = `I verify that I own the address ${address}. Timestamp: ${Date.now()}`

          if (!walletProvider || !address) throw new Error('Wallet not connected')
          const client = createWalletClient({
            transport: custom(walletProvider as any),
          })
          await client.signMessage({
            account: address as `0x${string}`,
            message
          })

          login(address)
          setStatus('success')
        } catch (err: any) {
          console.error(err)
          setStatus('error')
          setErrorMessage(err.message || 'User rejected signature')
        }
      }
    }

    verifyAndSign()
  }, [status, isConnected, address, addressInput, walletProvider])

  return (
    <div className="relative z-10 w-full max-w-md p-12 bg-surface/60 backdrop-blur-xl border border-white/5 rounded-3xl shadow-2xl text-center animate-fade-in mx-4">
      {status === 'success' ? (
        <div className="flex flex-col items-center gap-6 animate-fade-in">
          <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Verified Owner</h2>
            <p className="text-zinc-400 text-sm">You have successfully proved ownership of</p>
          </div>
          <div className="w-full p-4 bg-black/40 rounded-xl border border-white/5 font-mono text-sm text-zinc-300 break-all select-all">
            {addressInput}
          </div>
          <button
              type="submit"
              className="w-full py-4 text-lg font-semibold text-white bg-primary rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
              onClick={()=>navigate('/payment')}
            >
              Enter SigPad
            </button>
        </div>
      ) : (
        <>
          <h1 className="text-6xl font-bold py-4 mb-2 bg-gradient-to-br from-white to-indigo-400 bg-clip-text text-transparent tracking-tighter">SigPad</h1>
          <p className="text-gray-400 mb-10 text-lg">Verify your EVM address ownership to login</p>

          <form onSubmit={handleVerify} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2 text-left">
              <label htmlFor="address" className="text-sm font-medium text-gray-400 ml-1">Enter your Address</label>
              <input
                id="address"
                type="text"
                placeholder="0x..."
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                disabled={status === 'connecting' || status === 'signing'}
                className="w-full px-5 py-4 text-base bg-bg/60 border border-white/10 rounded-xl text-white transition-all focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 placeholder:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <button
              type="submit"
              disabled={!addressInput || status === 'connecting' || status === 'signing'}
              className="w-full py-4 text-lg font-semibold text-white bg-primary rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {status === 'idle' && 'Verify Ownership'}
              {status === 'connecting' && 'Connect Wallet...'}
              {status === 'signing' && 'Check Wallet...'}
              {status === 'error' && 'Try Again'}
            </button>
          </form>

          <div className="mt-4 text-xs text-gray-500">
            Supports MetaMask, WalletConnect, and more.
          </div>

          {errorMessage && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-300 text-sm text-left animate-shake">
              {errorMessage}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default App

```

## File: src/main.tsx

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import Payment from './pages/Payment.tsx'
import Layout from './Layout.tsx'
import { Web3Provider } from './provider/Web3Provider.tsx'
import { VerificationProvider } from './context/VerificationContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Web3Provider>
      <VerificationProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<App />} />
              <Route path="/payment" element={<Payment />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </VerificationProvider>
    </Web3Provider>
  </StrictMode>,
)

```

## File: src/index.css

```css
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: 'Outfit', system-ui, sans-serif;

  --color-bg: #050505;
  --color-surface: #121212;
  --color-primary: #8b5cf6;
  --color-primary-glow: rgba(139, 92, 246, 0.4);

  --animate-fade-in: fadeIn 0.8s ease-out;
  --animate-shake: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;

  @keyframes fadeIn {
    0% {
      opacity: 0;
      transform: translateY(20px);
    }

    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes shake {

    10%,
    90% {
      transform: translate3d(-1px, 0, 0);
    }

    20%,
    80% {
      transform: translate3d(2px, 0, 0);
    }

    30%,
    50%,
    70% {
      transform: translate3d(-4px, 0, 0);
    }

    40%,
    60% {
      transform: translate3d(4px, 0, 0);
    }
  }
}

:root {
  color-scheme: dark;
}

body {
  @apply bg-bg text-white font-sans min-h-screen overflow-x-hidden;
  background: radial-gradient(circle at 50% 0%, #1a1a2e 0%, #050505 70%);
}
```

## File: src/vite-env.d.ts

```typescript
/// <reference types="vite/client" />

interface Window {
    ethereum?: any;
}

```

## File: src/Layout.tsx

```tsx
import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './components/Header'

export default function Layout() {
    return (
        <main className="relative flex items-center justify-center min-h-screen w-full overflow-hidden">
            <Header />
            <Outlet />
            <Toaster position="top-center" richColors />
        </main>
    )
}

```

## File: src/context/VerificationContext.tsx

```tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useDisconnect } from 'wagmi'

interface VerificationContextType {
    verifiedAddress: string | null
    login: (address: string) => void
    logout: () => void
}

const VerificationContext = createContext<VerificationContextType | undefined>(undefined)

export function VerificationProvider({ children }: { children: ReactNode }) {
    const [verifiedAddress, setVerifiedAddress] = useState<string | null>(null)
    const { disconnect } = useDisconnect()

    useEffect(() => {
        const stored = localStorage.getItem('sigpad_verified_address')
        if (stored) {
            setVerifiedAddress(stored)
        }
    }, [])

    const login = (address: string) => {
        localStorage.setItem('sigpad_verified_address', address)
        setVerifiedAddress(address)
    }

    const logout = () => {
        localStorage.removeItem('sigpad_verified_address')
        setVerifiedAddress(null)
        disconnect()
    }

    return (
        <VerificationContext.Provider value={{ verifiedAddress, login, logout }}>
            {children}
        </VerificationContext.Provider>
    )
}

export function useVerification() {
    const context = useContext(VerificationContext)
    if (context === undefined) {
        throw new Error('useVerification must be used within a VerificationProvider')
    }
    return context
}

```

## File: src/provider/Web3Provider.tsx

```tsx
import { createAppKit } from '@reown/appkit/react'
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { mainnet, arbitrum } from '@reown/appkit/networks'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import type { PropsWithChildren } from 'react'

// 1. Get projectId
// 1. Get projectId
const projectId = 'ea521dfc2ea6cff10aaf89b1096b5445' // Using a different public testing ID

// 2. Set up Wagmi Adapter
export const networks = [mainnet, arbitrum]

export const wagmiAdapter = new WagmiAdapter({
    projectId,
    networks,
    ssr: true
})

// 3. Configure the metadata
const metadata = {
    name: 'SigPad',
    description: 'Verify your EVM address ownership',
    url: 'http://localhost:5173', // Updated to match local environment to avoid verify errors
    icons: ['https://avatars.githubusercontent.com/u/37784886']
}

// 4. Create the modal
createAppKit({
    adapters: [wagmiAdapter],
    networks: [mainnet, arbitrum],
    metadata,
    projectId,
    features: {
        analytics: true,
        email: false,
        socials: false
    }
})

const queryClient = new QueryClient()

export function Web3Provider({ children }: PropsWithChildren) {
    return (
        <WagmiProvider config={wagmiAdapter.wagmiConfig}>
            <QueryClientProvider client={queryClient}>
                {children}
            </QueryClientProvider>
        </WagmiProvider>
    )
}

```

## File: src/components/Header.tsx

```tsx
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useVerification } from '../context/VerificationContext'

export default function Header() {
    const { verifiedAddress, logout } = useVerification()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                <span className="text-2xl font-bold tracking-tighter bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                    SigPad
                </span>
            </div>
            {verifiedAddress && (
                <div className="flex items-center gap-3">
                    <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                        <span className="text-sm font-mono text-zinc-300">
                            {verifiedAddress.slice(0, 6)}...{verifiedAddress.slice(-4)}
                        </span>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(verifiedAddress)
                                toast.success('Address copied to clipboard')
                            }}
                            className="p-1 hover:text-white text-zinc-400 transition-colors"
                            title="Copy Address"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                            </svg>
                        </button>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="px-5 py-2 text-sm font-medium text-white/80 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 hover:text-white transition-all hover:border-white/20"
                    >
                        Logout
                    </button>
                </div>
            )}
        </header>
    )
}

```

## File: src/pages/Payment.tsx

```tsx
import { useState, useEffect } from 'react'

interface PaymentConfig {
    id: string
    name: string
    address: string
    chain: string
}

// Mock data - would typically come from an API or contract
const MOCK_CONFIGS: PaymentConfig[] = [
    { id: '1', name: 'Treasury Wallet', address: '0x71C...9A2', chain: 'Ethereum' },
    { id: '2', name: 'Operations Fund', address: '0x3d2...4b1', chain: 'Arbitrum' },
    { id: '3', name: 'Dev Grants', address: '0x9a1...c03', chain: 'Optimism' },
]

export default function Payment() {
    const [configs, setConfigs] = useState<PaymentConfig[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedConfig, setSelectedConfig] = useState<string>('')
    const [amount, setAmount] = useState('')

    useEffect(() => {
        // Simulate fetching saved configurations
        const timer = setTimeout(() => {
            setConfigs(MOCK_CONFIGS)
            if (MOCK_CONFIGS.length > 0) {
                setSelectedConfig(MOCK_CONFIGS[0].id)
            }
            setIsLoading(false)
        }, 800)
        return () => clearTimeout(timer)
    }, [])

    const handlePayment = (e: React.FormEvent) => {
        e.preventDefault()
        // Logic for payment would go here
        console.log('Processing payment:', { configId: selectedConfig, amount })
    }

    return (
        <div className="relative z-10 w-full max-w-md p-10 bg-surface/60 backdrop-blur-xl border border-white/5 rounded-3xl shadow-2xl animate-fade-in mx-4">
            <h2 className="text-2xl font-bold text-white mb-6">Make a Payment</h2>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                    <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-zinc-500 text-sm">Loading configurations...</p>
                </div>
            ) : (
                <form onSubmit={handlePayment} className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2 text-left">
                        <label className="text-sm font-medium text-gray-400 ml-1">Select Configuration</label>
                        <div className="grid gap-3">
                            {configs.map((config) => (
                                <label
                                    key={config.id}
                                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${selectedConfig === config.id
                                        ? 'bg-primary/10 border-primary/50 ring-1 ring-primary/20'
                                        : 'bg-bg/60 border-white/5 hover:bg-white/5'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="config"
                                            value={config.id}
                                            checked={selectedConfig === config.id}
                                            onChange={(e) => setSelectedConfig(e.target.value)}
                                            className="accent-primary"
                                        />
                                        <div className="flex flex-col text-left">
                                            <span className="text-white font-medium">{config.name}</span>
                                            <span className="text-xs text-zinc-500">{config.chain} • {config.address}</span>
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 text-left">
                        <label htmlFor="amount" className="text-sm font-medium text-gray-400 ml-1">Token Amount</label>
                        <input
                            id="amount"
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full px-5 py-4 text-base bg-bg/60 border border-white/10 rounded-xl text-white transition-all focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/20 placeholder:text-gray-600"
                            step="any"
                            min="0"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-4 text-lg font-semibold text-white bg-primary rounded-xl transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/40 active:translate-y-0"
                    >
                        Proceed to Pay
                    </button>
                </form>
            )}
        </div>
    )
}

```

