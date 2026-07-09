export default function SectionTitle({ eyebrow, title, description, align = 'left' }) {
  return (
    <div className={`mb-8 ${align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-red-800">{eyebrow}</p>}
      <h2 className="text-2xl font-bold text-stone-950 sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-base leading-7 text-stone-600">{description}</p>}
    </div>
  )
}
