import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import Header from './Header'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigation = useNavigationType()
  // "/summary/emi-due/manual" -> "/summary/emi-due": switching tabs is not a new page.
  const page = useLocation().pathname.split('/').slice(0, 3).join('/')

  useEffect(() => {
    // On back and forward the browser restores the old scroll position itself.
    if (navigation !== 'POP') window.scrollTo(0, 0)
  }, [page, navigation])

  return (
    <div className="min-h-svh lg:pl-64">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Header onOpenMenu={() => setMenuOpen(true)} />
      <main key={page} className="mx-auto max-w-[100rem] animate-fade p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  )
}
