import { CircleAlert } from 'lucide-react'

interface Props {
  message: string
  onRetry: () => void
}

export default function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="flex animate-rise flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <CircleAlert className="size-5 shrink-0" aria-hidden />
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Try again
      </button>
    </div>
  )
}
