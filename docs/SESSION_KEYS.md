# Session Keys Setup Guide

This guide explains how to configure thirdweb session keys for automatic transaction signing in the SigPad Admin application.

## What are Session Keys?

Session keys enable secure transaction execution on behalf of smart accounts without requiring the user to sign each transaction. This provides a smoother UX where:

1. Users connect once and authorize a "session key" (server wallet)
2. Future transactions can be signed automatically by the server
3. No more popup approvals for each transaction

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│  ┌─────────────────┐    ┌─────────────────────────────────────┐ │
│  │  ConnectButton  │───▶│  Smart Account (ERC-4337)           │ │
│  │  (with session  │    │  - User's wallet as admin           │ │
│  │   key config)   │    │  - Session key as authorized signer │ │
│  └─────────────────┘    └─────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend (Node.js + Engine)                  │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Engine Server Wallet                                        ││
│  │ - Signs transactions using session key                      ││
│  │ - No user approval needed                                   ││
│  │ - Executes on behalf of user's smart account                ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## Setup Steps

### 1. Create an Engine Server Wallet

First, you need a thirdweb Engine server wallet that will act as the session key:

1. Go to [thirdweb Dashboard](https://thirdweb.com/dashboard)
2. Navigate to Engine → Server Wallets
3. Create a new server wallet
4. Copy the wallet address (this is your `SESSION_KEY_ADDRESS`)

### 2. Configure Environment Variables

Add the session key address to your `.env` file:

```env
# Your thirdweb client ID
VITE_THIRDWEB_CLIENT_ID=your-client-id

# Session Key Server Wallet Address (Engine server wallet)
VITE_SESSION_KEY_ADDRESS=0x...your-engine-server-wallet-address
```

### 3. How It Works

When `VITE_SESSION_KEY_ADDRESS` is set:

1. **User connects** via ConnectButton with `accountAbstraction` enabled
2. **Smart Account is created** - user's wallet becomes the admin
3. **Session key is registered** - the server wallet is authorized as a signer
4. **Gasless transactions** - `sponsorGas: true` means users don't pay gas

### 4. Frontend Transactions (Current Behavior)

Currently, the frontend uses `useSendAndConfirmTransaction` hook for transactions (e.g., in `CreateAssetModal.tsx`). With smart accounts:

- ✅ Transactions are **gasless** (sponsored)
- ⚠️ Users still need to **approve** each transaction via their wallet

### 5. Backend Auto-Signing (Full Session Key Experience)

For **true automatic signing** with no user popups, you need a backend:

```typescript
// Backend: Execute transaction using Engine
import { Engine, sendTransaction, prepareContractCall, getContract } from "thirdweb";

const serverWallet = Engine.serverWallet({
  address: SESSION_KEY_ADDRESS,
  chain: baseSepolia,
  client,
  executionOptions: {
    entrypointVersion: "0.6",
    signerAddress: SESSION_KEY_ADDRESS,
    smartAccountAddress: userSmartAccountAddress, // From frontend
    type: "ERC4337",
  },
});

// Execute transaction - NO user approval needed!
const tx = await sendTransaction({
  account: serverWallet,
  transaction: prepareContractCall({
    contract: getContract({ client, chain, address: contractAddress }),
    method: "function mint(address to, uint256 amount)",
    params: [recipientAddress, amount],
  }),
});
```

### 6. Frontend API Call Pattern

In your frontend, call your backend API to execute transactions:

```typescript
import { executeViaBackend } from './hooks/useSessionKeyTransaction';

const handleAutoMint = async () => {
  const result = await executeViaBackend(
    'https://your-backend.com/api/session-tx',
    account.address, // User's smart account address
    {
      contractAddress: '0x...',
      method: 'function mint(address to, uint256 amount)',
      params: [recipientAddress, amount],
    }
  );
  console.log('Transaction hash:', result.transactionHash);
};
```

## Session Key Permissions

You can configure what the session key is allowed to do:

```typescript
sessionKey: {
  address: SESSION_KEY_ADDRESS,
  permissions: {
    // Option 1: Allow all contracts
    approvedTargets: "*",
    
    // Option 2: Specific contracts only (recommended for production)
    // approvedTargets: [
    //   "0x...factory-contract",
    //   "0x...token-contract",
    // ],
  },
},
```

## Security Considerations

1. **Use specific targets** - In production, specify exact contract addresses instead of `"*"`
2. **Secure the server wallet** - Store server wallet credentials in a vault
3. **Monitor usage** - Track session key transactions for suspicious activity
4. **Key rotation** - Regularly rotate session keys for enhanced security

## Checking Session Key Status

Use the provided hook to verify if a session key is active:

```typescript
import { useSessionKey } from './hooks/useSessionKeyTransaction';

function MyComponent() {
  const { 
    isSessionKeyConfigured, 
    isSessionKeyActive, 
    checkSessionKeyStatus 
  } = useSessionKey();

  useEffect(() => {
    if (isSessionKeyConfigured) {
      checkSessionKeyStatus();
    }
  }, [isSessionKeyConfigured]);

  return (
    <div>
      {isSessionKeyActive && <span>✅ Session key active</span>}
    </div>
  );
}
```

## Troubleshooting

### Session key not active
- Ensure the user connected AFTER session key was configured
- User may need to reconnect to register the session key

### Permission denied
- Check that the target contract is in `approvedTargets`
- Verify the session key address is correct

### Gas estimation failed
- Verify `sponsorGas: true` is set
- Check that you have credits in thirdweb dashboard for mainnet

## Resources

- [thirdweb Session Keys Documentation](https://portal.thirdweb.com/transactions/session-keys)
- [Account Abstraction Guide](https://portal.thirdweb.com/react/v5/account-abstraction/get-started)
- [Engine Documentation](https://portal.thirdweb.com/engine)
