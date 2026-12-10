export type SubjectType =
  | 'all'
  | 'book'
  | 'anime'
  | 'music'
  | 'game'
  | 'real';

export const subjectTypeMap: Record<SubjectType, string | null> = {
  'all': null,
  'book': '1',
  'anime': '2',
  'music': '3',
  'game': '4',
  'real': '6',
}

export type CollectionType =
  | 'all'
  | 'wish'
  | 'collect'
  | 'do'
  | 'doing'
  | 'on_hold'
  | 'dropped';

export const collectionTypeMap: Record<CollectionType, string | null> = {
  'all': null,
  'wish': '1',
  'collect': '2',
  'do': '3',
  'doing': '3',
  'on_hold': '4',
  'dropped': '5',
}

export interface SubjectImages {
  small: string,
  grid: string,
  medium: string,
  large: string,
  common: string,
}

/** The user's own collection record for a subject. */
export interface SubjectInterest {
  rate: number,
  type: number,
  comment: string,
  tags: string[],
  epStatus: number,
  volStatus: number,
  /** Unix timestamp in seconds. */
  updatedAt: number,
}

/** A subject as shown on the wall. Always has a cover and is never NSFW. */
export interface Subject {
  id: number,
  name: string,
  nameCN: string,
  type: number,
  info: string,
  nsfw: boolean,
  images: SubjectImages,
  rating: {
    rank: number,
    score: number,
    total: number,
  },
  interest?: SubjectInterest,
}

/** Raw item from the next API, where the cover may be missing. */
export type ApiSubject = Omit<Subject, 'images'> & { images?: SubjectImages }

export interface CollectionResponse {
  data: ApiSubject[];
  total: number;
}

export interface Params {
  username: string,
  /** One or more types; `['all']` means no filter. */
  subjectTypes: SubjectType[],
  /** One or more types; `['all']` means no filter. */
  collectionTypes: CollectionType[],
  aspectRatio?: number,
  rows?: number,
  padding?: number,
}
