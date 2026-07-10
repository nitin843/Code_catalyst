import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import About from '../pages/About.jsx'
import AdvertiseProducts from '../pages/AdvertiseProducts.jsx'
import BuyerDashboard from '../pages/BuyerDashboard.jsx'
import BuyerSignIn from '../pages/BuyerSignIn.jsx'
import BuyerSignUp from '../pages/BuyerSignUp.jsx'
import Cart from '../pages/Cart.jsx'
import CategoryPage from '../pages/CategoryPage.jsx'
import Contact from '../pages/Contact.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Home from '../pages/Home.jsx'
import LocalReach from '../pages/LocalReach.jsx'
import Marketplace from '../pages/Marketplace.jsx'
import ProductDetails from '../pages/ProductDetails.jsx'
import Sell from '../pages/Sell.jsx'
import SellerDashboard from '../pages/SellerDashboard.jsx'
import SellerSignIn from '../pages/SellerSignIn.jsx'
import SellerSignUp from '../pages/SellerSignUp.jsx'
import TrustworthySellers from '../pages/TrustworthySellers.jsx'

function RequireRole({ role, children }) {
  const { loading, user } = useAuth()
  if (loading) return <div className="px-4 py-16 text-center font-semibold text-stone-600">Loading account...</div>
  if (!user) return <Navigate to={role === 'seller' ? '/seller/sign-in' : '/buyer/sign-in'} replace />
  if (user.role !== role) return <Navigate to="/dashboard" replace />
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="categories/:categoryId" element={<CategoryPage />} />
        <Route path="products/:slug" element={<ProductDetails />} />
        <Route path="sell" element={<Sell />} />
        <Route path="advertise-products" element={<AdvertiseProducts />} />
        <Route path="trustworthy-sellers" element={<TrustworthySellers />} />
        <Route path="local-reach" element={<LocalReach />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="cart" element={<Cart />} />
        <Route path="buyer/sign-up" element={<BuyerSignUp />} />
        <Route path="buyer/sign-in" element={<BuyerSignIn />} />
        <Route path="seller/sign-up" element={<SellerSignUp />} />
        <Route path="seller/sign-in" element={<SellerSignIn />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="buyer/dashboard" element={<RequireRole role="buyer"><BuyerDashboard /></RequireRole>} />
        <Route path="seller/dashboard" element={<RequireRole role="seller"><SellerDashboard /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
