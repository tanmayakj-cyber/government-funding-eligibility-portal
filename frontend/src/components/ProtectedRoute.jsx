
import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute({ allowedRole }) {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && user.role !== allowedRole) {
    if (user.role === 'lecturer') {
      return <Navigate to="/lecturer" replace />
    }

    if (user.role === 'student') {
      return <Navigate to="/" replace />
    }

    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
