import { useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const fields = [
  { name: 'fullName', label: 'Full name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
  { name: 'location', label: 'Location', autoComplete: 'address-level2' },
  { name: 'preferredLocation', label: 'Preferred location' },
  { name: 'interests', label: 'Product interests', full: true },
]

export default function BuyerSignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8">
      <AuthForm
        title="Create a buyer account"
        description="Create a buyer account and start shopping with Supabase authentication."
        fields={fields}
        submitLabel="Sign up as Buyer"
        onSubmit={async (values) => {
          const result = await signUp('buyer', values)
          navigate('/dashboard')
          return result
        }}
      />
    </section>
  )
}
