import type { ReactNode } from 'react'
import type { Permission } from '../config/access'
import { useAuth } from '../context/auth'
import Message from './Message'

interface Props {
  permission: Permission
  children: ReactNode
}

export default function RequirePermission({ permission, children }: Props) {
  const { can } = useAuth()
  if (can(permission)) return children
  return (
    <Message
      title="No access"
      text="Your role does not have permission to view this page."
      showHomeLink={permission !== 'dashboard:view' && can('dashboard:view')}
    />
  )
}
