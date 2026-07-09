import { useCurrency } from '../context/CurrencyContext.jsx'

export default function Price({
  amount,
  className = '',
  nprClassName = 'font-semibold text-red-800',
  usdClassName = 'text-sm font-semibold text-stone-500',
  layout = 'stack',
}) {
  const { error, formatNpr, formatUsd } = useCurrency()
  const usdPrice = formatUsd(amount)
  const usdText = usdPrice ? `${usdPrice} USD` : error || 'Loading USD...'

  if (layout === 'inline') {
    return (
      <span className={className}>
        <span className={nprClassName}>{formatNpr(amount)}</span>
        <span className={usdClassName}> · {usdText}</span>
      </span>
    )
  }

  return (
    <span className={`block ${className}`}>
      <span className={`block ${nprClassName}`}>{formatNpr(amount)}</span>
      <span className={`block ${usdClassName}`}>{usdText}</span>
    </span>
  )
}
