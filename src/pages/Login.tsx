import { ArrowRight, Check, CircleAlert, Eye, EyeOff, LoaderCircle, Lock, Mail } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type SubmitEvent } from 'react'
import { login } from '../api/auth'
import { ApiError, USE_MOCK } from '../api/client'
import CoinBuddy, { type CoinMood, type Point } from '../components/CoinBuddy'
import { ROLES, type Role } from '../config/access'
import { DEMO_PASSWORD, demoEmail } from '../config/demo'
import type { User } from '../types'

interface Props {
  /** The previous session ran out, as opposed to a first visit or a sign-out */
  expired: boolean
  onSignedIn: (user: User) => void
}

/** Long enough to see the coin flip */
const CELEBRATION = 700

const INPUT =
  'h-12 w-full rounded-xl border border-line bg-white pl-11 text-base transition placeholder:text-slate-400 hover:border-brand-cyan focus:border-brand-indigo focus:outline-none focus:ring-4 focus:ring-brand-indigo/10'

const ICON = 'pointer-events-none absolute top-3.5 left-3.5 size-5 text-muted'

function errorMessage(error: unknown) {
  if (!(error instanceof ApiError)) return 'Could not reach the server. Check your connection.'
  if (error.status === 401) return 'That email and password do not match.'
  if (error.status === 429) return 'Too many attempts. Wait a little, then try again.'
  return `Could not sign you in. ${error.message}`
}

/** Roughly where the text cursor is, so the coin can read along. */
function textPosition(input: HTMLInputElement): Point {
  const box = input.getBoundingClientRect()
  return {
    x: box.left + Math.min(44 + input.value.length * 8, box.width - 16),
    y: box.top + box.height / 2,
  }
}

export default function Login({ expired, onSignedIn }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [status, setStatus] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState<string>()
  const [inPassword, setInPassword] = useState(false)
  const [lookAt, setLookAt] = useState<Point>()
  const passwordInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    document.title = 'Sign in · PettiCash'
  }, [])

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (status !== 'idle') return
    setStatus('busy')
    setError(undefined)
    try {
      const user = await login(email.trim(), password)
      setStatus('done')
      setTimeout(() => onSignedIn(user), CELEBRATION)
    } catch (reason) {
      setStatus('idle')
      setError(errorMessage(reason))
      passwordInput.current?.focus()
      passwordInput.current?.select()
    }
  }

  const fillDemo = (role: Role) => {
    setEmail(demoEmail(role))
    setPassword(DEMO_PASSWORD)
    setError(undefined)
  }

  const checkCapsLock = (event: KeyboardEvent) => setCapsLock(event.getModifierState('CapsLock'))

  let mood: CoinMood = 'idle'
  if (status === 'done') mood = 'happy'
  else if (error) mood = 'sad'
  else if (inPassword) mood = visible ? 'peeking' : 'hiding'

  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1">
      <section className="relative isolate flex flex-col items-center justify-center overflow-hidden bg-linear-to-br from-[#2b0b70] via-[#4a14a8] to-[#0a6f8a] px-6 pt-6 pb-12 text-white lg:p-12">
        <span
          className="absolute -top-24 -right-16 -z-10 size-96 animate-drift rounded-full bg-brand-cyan/30 blur-3xl"
          aria-hidden
        />
        <span
          className="absolute -bottom-32 -left-20 -z-10 size-96 animate-drift rounded-full bg-fuchsia-500/20 blur-3xl"
          aria-hidden
        />
        <CoinBuddy mood={mood} lookAt={lookAt} className="w-32 animate-rise lg:w-72" />
        <div className="hidden max-w-md animate-rise text-center lg:mt-12 lg:block">
          <p className="text-4xl font-extrabold tracking-tight text-balance">
            Every rupee, accounted for.
          </p>
          <p className="mt-3 text-white/80">
            Disbursements, repayments and collections in one place.
          </p>
        </div>
      </section>

      <main className="relative -mt-6 flex items-center justify-center rounded-t-3xl bg-canvas px-5 py-8 sm:px-10 lg:mt-0 lg:rounded-none">
        <div className="w-full max-w-md animate-rise">
          <div className="flex items-center gap-3">
            <span
              className="grid size-11 place-items-center rounded-2xl bg-white shadow-card"
              aria-hidden
            >
              <span className="brand-text text-2xl font-extrabold">P</span>
            </span>
            <span className="brand-text text-xl font-extrabold tracking-tight">PettiCash</span>
          </div>

          <h1 className="mt-8 text-3xl font-extrabold tracking-tight">Sign in</h1>
          <p className="mt-2 text-muted">
            {expired
              ? 'Your session ended. Sign in again to carry on where you left off.'
              : 'Use your work email to open the panel.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                Email
              </label>
              <div className="relative">
                <Mail className={ICON} aria-hidden />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  placeholder="you@company.com"
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError(undefined)
                    setLookAt(textPosition(event.target))
                  }}
                  onFocus={(event) => setLookAt(textPosition(event.target))}
                  onBlur={() => setLookAt(undefined)}
                  className={`${INPUT} pr-4`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold">
                Password
              </label>
              <div
                className="relative"
                onFocus={() => setInPassword(true)}
                onBlur={() => {
                  setInPassword(false)
                  setCapsLock(false)
                }}
              >
                <Lock className={ICON} aria-hidden />
                <input
                  ref={passwordInput}
                  id="password"
                  name="password"
                  type={visible ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  aria-describedby={capsLock ? 'caps-lock' : undefined}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError(undefined)
                  }}
                  onKeyDown={checkCapsLock}
                  onKeyUp={checkCapsLock}
                  className={`${INPUT} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setVisible((value) => !value)}
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  className="absolute top-1.5 right-1.5 grid size-9 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink"
                >
                  {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              {capsLock && (
                <p id="caps-lock" role="status" className="mt-2 text-sm text-amber-800">
                  Caps Lock is on
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="flex animate-rise items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <CircleAlert className="size-5 shrink-0" aria-hidden />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={status !== 'idle'}
              className="brand-gradient group flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold text-white shadow-brand transition not-disabled:hover:-translate-y-0.5 not-disabled:active:scale-98"
            >
              {status === 'idle' && (
                <>
                  Sign in
                  <ArrowRight
                    className="size-5 transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </>
              )}
              {status === 'busy' && (
                <>
                  <LoaderCircle className="size-5 animate-spin" aria-hidden />
                  Signing in…
                </>
              )}
              {status === 'done' && (
                <>
                  <Check className="size-5" aria-hidden />
                  Signed in
                </>
              )}
            </button>
          </form>

          {USE_MOCK && (
            <div className="mt-8 border-t border-line pt-6">
              <p className="text-sm text-muted">
                Dummy data is on. Pick a role to fill in a demo account.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => fillDemo(role)}
                    aria-pressed={email === demoEmail(role)}
                    className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-semibold capitalize transition hover:border-brand-cyan active:scale-95 aria-pressed:border-brand-indigo aria-pressed:text-brand-indigo"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
