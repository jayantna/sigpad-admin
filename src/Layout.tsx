import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './components/Header'

export default function Layout() {
    return (
        <main className="relative min-h-screen w-full overflow-x-hidden">
            <Header />
            <Outlet />
            <Toaster position="top-center" richColors />
        </main>
    )
}
