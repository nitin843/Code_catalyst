// oxlint-disable react-refresh/only-export-components
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CurrencyContext = createContext(null)

const nprFormatter = new Intl.NumberFormat('en-NP', {
  style: 'currency',
  currency: 'NPR',
  maximumFractionDigits: 0,
})

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function CurrencyProvider({ children }) {
  const [usdToNpr, setUsdToNpr] = useState(null)
  const [updatedAt, setUpdatedAt] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadRate() {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Unable to load exchange rate')

        const data = await response.json()
        if (data.result !== 'success' || !data.rates?.NPR) {
          throw new Error('NPR exchange rate unavailable')
        }

        setUsdToNpr(data.rates.NPR)
        setUpdatedAt(data.time_last_update_utc || '')
      } catch (caughtError) {
        if (caughtError.name !== 'AbortError') {
          setError('USD unavailable')
        }
      }
    }

    loadRate()

    return () => controller.abort()
  }, [])

  const value = useMemo(() => {
    const formatNpr = (amount) => nprFormatter.format(amount)
    const formatUsd = (amount) => (usdToNpr ? usdFormatter.format(amount / usdToNpr) : null)

    return {
      usdToNpr,
      updatedAt,
      error,
      formatNpr,
      formatUsd,
    }
  }, [error, updatedAt, usdToNpr])

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
}

export const useCurrency = () => useContext(CurrencyContext)
