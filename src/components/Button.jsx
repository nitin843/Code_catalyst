import { Link } from 'react-router-dom'

const variants = {
  primary: 'bg-red-800 text-white shadow-sm hover:bg-red-900 focus-visible:ring-red-700',
  secondary: 'bg-white text-red-900 border border-red-100 hover:bg-red-50 focus-visible:ring-red-700',
  gold: 'bg-amber-500 text-stone-950 hover:bg-amber-400 focus-visible:ring-amber-500',
  ghost: 'bg-transparent text-stone-700 hover:bg-stone-100 focus-visible:ring-red-700',
  danger: 'bg-red-50 text-red-800 hover:bg-red-100 focus-visible:ring-red-700',
}

export default function Button({ children, variant = 'primary', className = '', to, href, ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${variants[variant]} ${className}`

  if (href) {
    return (
      <a className={classes} href={href} {...props}>
        {children}
      </a>
    )
  }

  if (to) {
    return (
      <Link className={classes} to={to} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button className={classes} type="button" {...props}>
      {children}
    </button>
  )
}
