import { Link, useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const fields = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
  { name: 'location', label: 'Location', autoComplete: 'address-level2' },
  { name: 'shopName', label: 'Business/shop name' },
  { name: 'category', label: 'Product category' },
  { name: 'description', label: 'Short business description', type: 'textarea', full: true },
]

export default function SellerSignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8">
      <AuthForm
        title="Create a seller account"
        description="Create a seller account and manage your NepShip marketplace profile."
        fields={fields}
        submitLabel="Sign up as Seller"
        onSubmit={async (values) => {
          const result = await signUp('seller', values)
          navigate('/dashboard')
          return result
        }}
      />
      <p className="mt-5 text-center text-sm text-stone-600">
        Already have a seller account?{' '}
        <Link className="font-semibold text-red-800 hover:text-red-900" to="/seller/sign-in">
          Sign in
        </Link>
      </p>
    </section>
  )
}
