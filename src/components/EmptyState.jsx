import { PackageSearch } from 'lucide-react'
import Button from './Button.jsx'

export default function EmptyState({ title, message, actionLabel, actionTo }) {
  return (
    <div className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-lg bg-red-50 text-red-800">
        <PackageSearch className="size-7" aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-lg font-bold text-stone-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-stone-600">{message}</p>
      {actionLabel && actionTo && (
        <Button to={actionTo} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
