import { collectionTypeMap, subjectTypeMap, type CollectionResponse, type Params, type Subject } from './types'

// Base URL of the proxy in front of next.bgm.tv (see worker/). Empty in dev,
// where the Vite dev server proxies /p1 itself.
const API_BASE = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')

/** How many subjects the wall works with. Also the API's page size limit. */
export const MAX_SUBJECTS = 100

/**
 * Fetches the user's most recently updated collections.
 *
 * The API takes a single subject type and a single collection type, so each
 * combination of the requested types is fetched separately. The results are
 * merged and the most recently updated MAX_SUBJECTS are kept.
 */
export async function getSubjects(params: Params): Promise<Subject[]> {
  const subjectCodes = toCodes(params.subjectTypes, subjectTypeMap)
  const collectionCodes = toCodes(params.collectionTypes, collectionTypeMap)

  const requests = subjectCodes.flatMap(subjectCode =>
    collectionCodes.map(collectionCode =>
      fetchPage(getApiUrl(params.username, subjectCode, collectionCode))
    )
  )

  const pages = await Promise.all(requests)

  return uniqueById(pages.flat())
    .sort((a, b) => (b.interest?.updatedAt ?? 0) - (a.interest?.updatedAt ?? 0))
    .slice(0, MAX_SUBJECTS)
}

async function fetchPage(url: string): Promise<Subject[]> {
  try {
    const response = await fetch(url)

    if (!response.ok) {
      console.error(`Bangumi API 请求失败 (${response.status}): ${response.statusText}`)
      console.error('请求URL:', url)
      return []
    }

    const data: CollectionResponse = await response.json()

    // The API leaves NSFW subjects out for anonymous requests. The nsfw check
    // is a second line of defence in case that ever changes.
    return data.data.filter((s): s is Subject => !s.nsfw && !!s.images?.common)
  } catch (error) {
    console.error('获取 Bangumi 收藏失败:', error)
    return []
  }
}

export function uniqueById(subjects: Subject[]): Subject[] {
  return [...new Map(subjects.map(s => [s.id, s])).values()]
}

/** Maps type names to distinct API codes. `[null]` means "no filter". */
function toCodes<T extends string>(types: T[], map: Record<T, string | null>): (string | null)[] {
  const codes = types.map(type => map[type] ?? null)
  if (codes.length === 0 || codes.includes(null)) return [null]
  return [...new Set(codes)]
}

const getApiUrl = (username: string, subjectCode: string | null, collectionCode: string | null): string => {
  const searchParams: Record<string, string> = {
    limit: MAX_SUBJECTS.toString(),
    offset: '0',
  }

  if (subjectCode) searchParams.subjectType = subjectCode
  if (collectionCode) searchParams.type = collectionCode

  return `${API_BASE}/p1/users/${encodeURIComponent(username)}/collections/subjects?`
    + new URLSearchParams(searchParams).toString()
}
