export type Kind = 'fish' | 'bugs' | 'sea'

export interface Critter {
  k: Kind
  i: number
  fr: string
  en: string
  m: number[]
  t: number[]
  l: string
  w: 'rain' | ''
  r: string
  p: number
  ic: string
  sh?: string | number   // shadow size (fish, sea)
  cj?: number            // prix CJ (fish)
  fk?: number            // prix Lionel (bugs)
  sp?: string            // vitesse d'ombre (sea)
}

export interface CaughtState {
  caught: {
    fish: Record<string, string | null>
    bugs: Record<string, string | null>
    sea: Record<string, string | null>
  }
}

export interface Filters {
  kind: 'all' | Kind
  missingOnly: boolean
  rainOnly: boolean
}
