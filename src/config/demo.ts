import type { Role } from './access'

/** Sign-in details for dummy-data mode only. The real API never uses these. */
export const DEMO_PASSWORD = 'demo1234'
export const demoEmail = (role: Role) => `${role}@petticash.test`
