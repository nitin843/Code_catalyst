import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import BuyerDashboard from './BuyerDashboard.jsx'
import SellerDashboard from './SellerDashboard.jsx'

export default function Dashboard() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/buyer/sign-in" replace />

  return user.role === 'seller' ? <SellerDashboard /> : <BuyerDashboard />
}
