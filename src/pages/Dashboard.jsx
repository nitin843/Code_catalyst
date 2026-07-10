import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import BuyerDashboard from './BuyerDashboard.jsx'
import SellerDashboard from './SellerDashboard.jsx'

export default function Dashboard() {
  const { loading, user } = useAuth()

  if (loading) return <section className="px-4 py-16 text-center font-semibold text-stone-600">Loading account...</section>
  if (!user) return <Navigate to="/buyer/sign-in" replace />

  return user.role === 'seller' ? <SellerDashboard /> : <BuyerDashboard />
}
