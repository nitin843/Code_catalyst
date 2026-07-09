import { useNavigate } from 'react-router-dom'
import AuthForm from '../components/AuthForm.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function SellerSignIn() {
  const { signIn } = useAuth()
  const navigate = useNavigate()

  return (
    <section className="px-4 py-12 sm:px-6 lg:px-8">
      <AuthForm
        title="Seller sign in"
        description="Use any email and password for the mock login."
        fields={[
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
          { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
        ]}
        submitLabel="Sign in as Seller"
        onSubmit={(values) => {
          signIn('seller', values)
          navigate('/dashboard')
        }}
      />
    </section>
  )
}
