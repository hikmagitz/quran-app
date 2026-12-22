interface Props<T extends string | number> {
  label: string
  value: T | undefined
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}

/** A row of mutually exclusive buttons. */
export function Choice<T extends string | number>({ label, value, options, onChange }: Props<T>) {
  return (
    <div className="choice" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  )
}
