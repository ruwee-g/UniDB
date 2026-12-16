import logoUrl from '../assets/icons/Database_duotone.svg'
import searchUrl from '../assets/icons/Search_duotone_line.svg'
import addUrl from '../assets/icons/Add_round_duotone_line.svg'
import importUrl from '../assets/icons/Import_duotone_line.svg'
import exportUrl from '../assets/icons/Export_duotone_line.svg'
import closeUrl from '../assets/icons/Close_round_duotone_line.svg'
import menuUrl from '../assets/icons/Meatballs_menu.svg'
import copyUrl from '../assets/icons/Copy.svg'
import trashUrl from '../assets/icons/Trash_duotone_line.svg'
import textUrl from '../assets/icons/Text.svg'
import refreshUrl from '../assets/icons/Refresh_2.svg'

const ICONS = {
  logo: logoUrl,
  search: searchUrl,
  add: addUrl,
  import: importUrl,
  export: exportUrl,
  close: closeUrl,
  menu: menuUrl,
  copy: copyUrl,
  trash: trashUrl,
  text: textUrl,
  refresh: refreshUrl,
} as const

export type IconName = keyof typeof ICONS

type Props = {
  name: IconName
  size?: number
  className?: string
  alt?: string
  style?: React.CSSProperties
}

export function Icon({ name, size = 18, className, alt = '', style }: Props) {
  return (
    <img
      src={ICONS[name]}
      width={size}
      height={size}
      className={className}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      style={style}
    />
  )
}
