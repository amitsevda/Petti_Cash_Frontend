interface Props {
  label: string
  checked: boolean
  disabled?: boolean
  title?: string
  onChange: (checked: boolean) => void
}

export default function Switch({ label, checked, disabled, title, onChange }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      title={title}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full align-middle transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-brand-indigo' : 'bg-slate-400'
      }`}
    >
      <span
        className={`absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform duration-300 ease-out-soft ${
          checked ? 'translate-x-5' : ''
        }`}
      />
    </button>
  )
}
