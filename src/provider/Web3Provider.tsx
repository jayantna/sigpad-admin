import { ThirdwebProvider } from "thirdweb/react";
import type { PropsWithChildren } from 'react'

export function Web3Provider({ children }: PropsWithChildren) {
    return (
        <ThirdwebProvider>
            {children}
        </ThirdwebProvider>
    )
}
