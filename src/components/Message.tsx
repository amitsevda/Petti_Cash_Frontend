import { Link } from 'react-router'

interface Props {
  title: string
  text: string
  showHomeLink?: boolean
}

export default function Message({ title, text, showHomeLink = true }: Props) {
  return (
    <div className="mx-auto mt-16 max-w-md animate-rise rounded-3xl border border-line bg-white p-10 text-center shadow-card">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted">{text}</p>
      {showHomeLink && (
        <Link
          to="/"
          className="brand-gradient mt-6 inline-block rounded-xl px-5 py-2.5 font-semibold text-white shadow-brand transition hover:-translate-y-0.5 active:scale-95"
        >
          Go to dashboard
        </Link>
      )}
    </div>
  )
}
