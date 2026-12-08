
import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  Outlet,
  useNavigate
} from 'react-router-dom'

import SubmitProject from './pages/SubmitProject'
import Themes from './pages/Themes'
import Login from './pages/Login'
import Register from './pages/Register'
import MyProjects from './pages/MyProjects'
import LecturerDashboard from './pages/LecturerDashboard'
import ProjectDetails from './pages/ProjectDetails'
import ProtectedRoute from './components/ProtectedRoute'

import api from './services/api'
import './App.css'


// STUDENT DASHBOARD
function Dashboard() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/student/projects/my')
        const data = response.data.data

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.projects)
            ? data.projects
            : []

        setProjects(list)
      } catch (error) {
        console.error('Unable to fetch projects:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const assessed = projects.filter(
    project => project.status?.toLowerCase() === 'assessed'
  ).length

  const pending = projects.length - assessed

  return (
    <div className="page-container">
      <section className="dashboard-heading">
        <p className="eyebrow">STUDENT PROJECT PORTAL</p>
        <h1>Welcome back, {user.name || 'Student'}!</h1>
        <p>
          Manage your project submissions and explore their
          alignment with KSCST programme themes.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <p>Total Projects</p>
          <h2>{loading ? '...' : projects.length}</h2>
          <small>Projects submitted</small>
        </div>

        <div className="stat-card">
          <p>Assessed Projects</p>
          <h2>{loading ? '...' : assessed}</h2>
          <small>Assessment completed</small>
        </div>

        <div className="stat-card">
          <p>Pending Projects</p>
          <h2>{loading ? '...' : pending}</h2>
          <small>Awaiting assessment</small>
        </div>
      </section>

      <section className="recent-project">
        <h2>Start a New Project</h2>
        <p>
          Submit your project details for preliminary
          KSCST theme assessment.
        </p>
        <Link to="/submit" className="primary-btn">
          + Submit New Project
        </Link>
      </section>

      <section className="recent-project">
        <h2>My Project Submissions</h2>

        {loading ? (
          <p>Loading your projects...</p>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <h3>No projects submitted yet</h3>
            <p>Your submitted projects will appear here.</p>
          </div>
        ) : (
          projects.slice(0, 3).map(project => (
            <div key={project._id}>
              <h3>{project.projectTitle}</h3>
              <p>Status: {project.status || 'Submitted'}</p>
            </div>
          ))
        )}

        <Link to="/projects">View all projects →</Link>
      </section>
    </div>
  )
}


// STUDENT PROFILE
function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  return (
    <div className="page-container">
      <h1>My Profile</h1>
      <p>View your registered account details.</p>

      <div className="recent-project">
        <p><strong>Name:</strong> {user.name || 'Not available'}</p>
        <p><strong>Email:</strong> {user.email || 'Not available'}</p>
        <p><strong>Role:</strong> {user.role || 'Student'}</p>
        <p><strong>USN:</strong> {user.usn || 'Not available'}</p>
      </div>
    </div>
  )
}


// STUDENT LAYOUT
function StudentLayout() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="student-layout">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">K</span>
          <span>Project Portal</span>
        </Link>

        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/submit">Submit Project</NavLink>
          <NavLink to="/projects">My Projects</NavLink>
          <NavLink to="/themes">KSCST Themes</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>

        <div className="navbar-user">
          <span>{user.name || 'Student'}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <Outlet />

      <footer>
        Student Project Funding Assessment Portal
        <span>
          Preliminary assessment only · Not an official KSCST decision
        </span>
      </footer>
    </div>
  )
}


// MAIN APPLICATION
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student routes */}
        <Route element={<ProtectedRoute allowedRole="student" />}>
          <Route element={<StudentLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/submit" element={<SubmitProject />} />
            <Route path="/projects" element={<MyProjects />} />
            <Route path="/themes" element={<Themes />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* Lecturer routes */}
        <Route element={<ProtectedRoute allowedRole="lecturer" />}>
          <Route path="/lecturer" element={<LecturerDashboard />} />
          <Route
            path="/lecturer/submissions/:id"
            element={<ProjectDetails />}
          />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
