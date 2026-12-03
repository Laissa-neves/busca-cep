import { useId, type ComponentProps } from 'react'
import { CONTROL_CLASS, describedBy, ERROR_CLASS, LABEL_CLASS } from './fieldStyles'

type SelectFieldProps = Omit<ComponentProps<'select'>, 'className'> & {
  label: string
  error?: string
  className?: string
}

export function SelectField({ label, error, className, id, children, ...props }: SelectFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-erro`

  return (
    <div className={className}>
      <label htmlFor={fieldId} className={LABEL_CLASS}>
        {label}
      </label>
      <select
        id={fieldId}
        className={CONTROL_CLASS}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(error && errorId)}
        aria-required
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className={ERROR_CLASS}>
          {error}
        </p>
      )}
    </div>
  )
}
