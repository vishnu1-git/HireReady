export const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('hr_token') : null
export const getUser = () => {
  if (typeof window === 'undefined') return null
  const u = localStorage.getItem('hr_user')
  return u ? JSON.parse(u) : null
}
export const setAuth = (token: string, user: any) => {
  localStorage.setItem('hr_token', token)
  localStorage.setItem('hr_user', JSON.stringify(user))
}
export const logout = () => {
  localStorage.removeItem('hr_token')
  localStorage.removeItem('hr_user')
}
export const isAuthenticated = () => !!getToken()
