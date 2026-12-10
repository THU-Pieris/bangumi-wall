import { useState, useEffect, useCallback } from 'react'
import { collectionTypeMap, subjectTypeMap, type Params } from '../types'

export function useHash(defaultParams: Params): Params {

  const getParamsFromHash = useCallback((): Params => {
    const hash = window.location.hash.slice(1)
    const hashParams = new URLSearchParams(hash)

    const username = hashParams.get('username') ?? defaultParams.username
    const subjectTypes = toTypeList(hashParams.get('subject'), subjectTypeMap) ?? defaultParams.subjectTypes
    const collectionTypes = toTypeList(hashParams.get('collection'), collectionTypeMap) ?? defaultParams.collectionTypes
    const aspectRatio = toNumber(hashParams.get('aspect')) ?? defaultParams.aspectRatio
    const rows = toNumber(hashParams.get('rows')) ?? defaultParams.rows
    const padding = toNumber(hashParams.get('padding')) ?? defaultParams.padding

    return {
      username,
      subjectTypes,
      collectionTypes,
      aspectRatio,
      rows,
      padding,
    }
  }, [defaultParams])

  const [params, setParams] = useState<Params>(getParamsFromHash)

  useEffect(() => {
    const handleHashChange = () => {
      const newParams = getParamsFromHash()
      setParams(prevParams =>
        JSON.stringify(prevParams) !== JSON.stringify(newParams) ? newParams : prevParams
      )
    }

    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [getParamsFromHash])

  return params
}

/**
 * Parses a comma separated list such as `anime,game`. Unknown values are
 * dropped. Returns `['all']` when `all` is present or nothing valid is left,
 * and null when the parameter is absent.
 */
function toTypeList<T extends string>(value: string | null, map: Record<T, string | null>): T[] | null {
  if (value === null) return null

  const all = 'all' as T
  const items = value
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter((item): item is T => Object.hasOwn(map, item))

  if (items.length === 0 || items.includes(all)) return [all]

  return [...new Set(items)]
}

const toNumber = (value: string | null): number | null => {
  if (value === null || value.trim() === '') {
    return null
  }

  if (value.includes('/')) {
    const parts = value.split('/')

    if (parts.length === 2) {
      const numerator = parseFloat(parts[0])
      const denominator = parseFloat(parts[1])

      if (!isNaN(numerator) && !isNaN(denominator) && denominator !== 0) {
        return numerator / denominator
      }
    }
  } else {
    const num = parseFloat(value)
    if (!isNaN(num)) {
      return num
    }
  }

  return null
}