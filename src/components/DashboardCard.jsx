export default function DashboardCard({ label, value, helper, icon: Icon }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-stone-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-stone-950">{value}</p>
          {helper && <p className="mt-2 text-sm text-stone-500">{helper}</p>}
        </div>
        {Icon && (
          <div className="flex size-11 items-center justify-center rounded-lg bg-red-50 text-red-800">
            <Icon className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  )
}
