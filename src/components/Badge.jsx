const styles = {
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  Pending: 'bg-amber-50 text-amber-800 border-amber-100',
  Sold: 'bg-stone-100 text-stone-700 border-stone-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-100',
  Processing: 'bg-blue-50 text-blue-800 border-blue-100',
  default: 'bg-red-50 text-red-800 border-red-100',
}

export default function Badge({ children, tone }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${styles[tone || children] || styles.default}`}>
      {children}
    </span>
  )
}
