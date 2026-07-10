import { Outlet, useLocation } from 'react-router-dom'
import BuyerChatbot from './BuyerChatbot.jsx'
import Footer from './Footer.jsx'
import Navbar from './Navbar.jsx'

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-dvh bg-stone-50 text-stone-800">
      <Navbar />
      <main className="page-transition" key={location.pathname}>
        <Outlet />
      </main>
      <BuyerChatbot />
      <Footer />
    </div>
  )
}
