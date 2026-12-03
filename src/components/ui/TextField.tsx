import { useId, type ComponentProps, type ReactNode } from 'react'
import { CONTROL_CLASS, describedBy, ERROR_CLASS, HINT_CLASS, LABEL_CLASS } from './fieldStyles'

type TextFieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  label: string
  error?: string
  hint?: ReactNode
  optional?: boolean
  className?: string
  inputClassName?: string
}

export function TextField({
  label,
  error,
  hint,
  optional = false,
  className,
  inputClassName = '',
  id,
  ...props
}: TextFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-erro`
  const hintId = `${fieldId}-dica`

  return (
    <div className={className}>
      <label htmlFor={fieldId} className={LABEL_CLASS}>
        {label}
        {optional && <span className="font-normal text-muted"> (opcional)</span>}
      </label>
      <input
        id={fieldId}
        className={`${CONTROL_CLASS} ${inputClassName}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint !== undefined && hintId, error && errorId)}
        aria-required={optional ? undefined : true}
        {...props}
      />
      {hint !== undefined && (
        <div id={hintId} className={HINT_CLASS}>
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} className={ERROR_CLASS}>
          {error}
        </p>
      )}
    </div>
  )
}
