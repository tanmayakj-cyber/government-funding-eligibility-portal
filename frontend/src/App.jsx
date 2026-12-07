
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link
} from 'react-router-dom'

import SubmitProject from './pages/SubmitProject'
import Themes from './pages/Themes'
import Login from './pages/Login'
import LecturerDashboard from './pages/LecturerDashboard'
import ProjectDetails from './pages/ProjectDetails'
import './App.css'


// STUDENT DASHBOARD
function Dashboard() {
  return (
    <>
      <section className="welcome-section">
        <div>
          <p className="eyebrow">STUDENT PROJECT PORTAL</p>
          <h1>Welcome back!</h1>
          <p>
            Manage your project submissions and assess their
            alignment with KSCST programme themes.
          </p>
        </div>
        <div className="welcome-icon">🎓</div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon blue">▤</span>
          <p>Total Projects</p>
          <h2>0</h2>
          <small>Projects submitted</small>
        </div>

        <div className="stat-card">
          <span className="stat-icon green">✓</span>
          <p>Assessed Projects</p>
          <h2>0</h2>
          <small>Matching assessment completed</small>
        </div>

        <div className="stat-card">
          <span className="stat-icon orange">◷</span>
          <p>Pending Projects</p>
          <h2>0</h2>
          <small>Awaiting assessment</small>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel project-panel">
          <div className="panel-heading">
            <div>
              <h2>Start a New Project</h2>
              <p>
                Submit your project for preliminary theme assessment.
              </p>
            </div>
            <span className="panel-icon">＋</span>
          </div>

          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>Ready to submit your project?</h3>
            <p>
              Enter your project title, problem statement,
              domain and team details to begin.
            </p>
            <Link to="/submit" className="primary-btn">
              + Submit New Project
            </Link>
          </div>
        </div>

        <div className="panel info-panel">
          <h2>About KSCST SPP</h2>
          <p>
            The Student Project Programme supports student
            projects across various engineering and science disciplines.
          </p>

          <div className="info-highlight">
            <strong>19 Broad Indicative Themes</strong>
            <p>Explore themes relevant to your project.</p>
          </div>
        </div>
      </section>

      <section className="panel submissions-panel">
        <div className="panel-heading">
          <div>
            <h2>My Project Submissions</h2>
            <p>Track your submitted project assessments.</p>
          </div>
          <span className="status-badge">No submissions</span>
        </div>

        <div className="table-empty">
          <span>📂</span>
          <p>No projects submitted yet.</p>
        </div>
      </section>
    </>
  )
}

// STUDENT PORTAL
function StudentPortal() {
  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">K</div>
          <div>
            <h2>Project Portal</h2>
            <p>Student Workspace</p>
          </div>
        </div>

        <p className="nav-heading">MENU</p>

        <nav>
          <NavLink to="/" end className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }>
            ▦ Dashboard
          </NavLink>

          <NavLink to="/submit" className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }>
            ＋ Submit Project
          </NavLink>

          <NavLink to="/projects" className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }>
            ▤ My Projects
          </NavLink>

          <NavLink to="/themes" className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }>
            ◇ KSCST Themes
          </NavLink>

          <NavLink to="/profile" className={({ isActive }) =>
            isActive ? 'nav-link active' : 'nav-link'
          }>
            ◯ My Profile
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <p>Student Project Programme</p>
          <strong>KSCST – 50th Series</strong>
          <small>Academic Year 2026–27</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Student Workspace</p>
            <h2>Student Portal</h2>
          </div>

          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student</strong>
              <small>Student Account</small>
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/submit" element={<SubmitProject />} />
          <Route path="/themes" element={<Themes />} />
          <Route path="/projects" element={<h2>My Projects</h2>} />
          <Route path="/profile" element={<h2>My Profile</h2>} />
        </Routes>

        <footer>
          Student Project Funding Assessment Portal
          <span>
            Preliminary assessment only · Not an official KSCST decision
          </span>
        </footer>
      </main>

    </div>
  )
}


// MAIN APPLICATION
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/lecturer" element={<LecturerDashboard />} />

        <Route
          path="/lecturer/submissions/:id"
          element={<ProjectDetails />}
        />

        <Route path="/*" element={<StudentPortal />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
