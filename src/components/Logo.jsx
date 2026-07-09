export default function Logo({ className = '', inverted = false }) {
  const background = inverted ? 'bg-white' : 'bg-transparent'

  return (
    <img
      className={`h-14 w-auto rounded-md object-contain ${background} ${className}`}
      src="/nepship-logo.svg"
      alt="NepShip"
    />
  )
}
