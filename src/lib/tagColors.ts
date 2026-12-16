export type TagTone = {
  bg: string
  fg: string
  border: string
}

const TAG_PALETTE: TagTone[] = [
  { bg: '#3B82F6', fg: '#FFFFFF', border: '#3B82F6' }, // blue
  { bg: '#22C55E', fg: '#FFFFFF', border: '#22C55E' }, // green
  { bg: '#F97316', fg: '#FFFFFF', border: '#F97316' }, // orange
  { bg: '#EC4899', fg: '#FFFFFF', border: '#EC4899' }, // pink
  { bg: '#8B5CF6', fg: '#FFFFFF', border: '#8B5CF6' }, // purple
  { bg: '#EAB308', fg: '#3F2A00', border: '#EAB308' }, // yellow
  { bg: '#14B8A6', fg: '#FFFFFF', border: '#14B8A6' }, // teal
  { bg: '#EF4444', fg: '#FFFFFF', border: '#EF4444' }, // red
  { bg: '#06B6D4', fg: '#FFFFFF', border: '#06B6D4' }, // cyan
]

export function tagTone(tag: string): TagTone {
  const key = tag.trim().toLowerCase()
  let hash = 0
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return TAG_PALETTE[hash % TAG_PALETTE.length]
}
