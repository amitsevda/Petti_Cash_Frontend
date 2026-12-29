import { BrowserRouter, Route, Routes } from 'react-router'
import Message from './components/Message'
import RequirePermission from './components/RequirePermission'
import { MENU } from './config/menu'
import AuthProvider from './context/AuthProvider'
import DashboardProvider from './context/DashboardProvider'
import AppLayout from './layout/AppLayout'
import Access from './pages/Access'
import Dashboard from './pages/Dashboard'
import Summary from './pages/Summary'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DashboardProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                index
                element={
                  <RequirePermission permission="dashboard:view">
                    <Dashboard />
                  </RequirePermission>
                }
              />
              {MENU.filter((item) => item.comingSoon).map((item) => (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    <RequirePermission permission={item.permission}>
                      <Message title={item.label} text="This page is coming soon." />
                    </RequirePermission>
                  }
                />
              ))}
              <Route
                path="access"
                element={
                  <RequirePermission permission="access:view">
                    <Access />
                  </RequirePermission>
                }
              />
              <Route path="summary/:cardId/:metricId?" element={<Summary />} />
              <Route
                path="*"
                element={<Message title="Page not found" text="This page does not exist." />}
              />
            </Route>
          </Routes>
        </DashboardProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
