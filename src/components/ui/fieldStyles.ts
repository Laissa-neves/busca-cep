export const LABEL_CLASS = 'mb-1.5 block text-sm font-medium text-ink'

export const CONTROL_CLASS =
  'block min-h-11 w-full rounded-md border border-line-strong bg-white px-3 text-base text-ink placeholder:text-muted/70 aria-invalid:border-danger aria-invalid:bg-danger-soft/40'

export const ERROR_CLASS = 'mt-1.5 text-sm font-medium text-danger'

export const HINT_CLASS = 'mt-1.5 text-sm text-muted'

export function describedBy(...ids: Array<string | false | undefined>): string | undefined {
  const present = ids.filter(Boolean)
  return present.length > 0 ? present.join(' ') : undefined
}
