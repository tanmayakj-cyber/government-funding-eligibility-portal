
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import '../styles/LecturerDashboard.css'


function LecturerDashboard() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [domainFilter, setDomainFilter] = useState('all')

  const fetchSubmissions = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/lecturer/submissions')

      setSubmissions(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load project submissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  const loadSubmissions = async () => {
    try {
      setError('')

      const response = await api.get('/lecturer/submissions')
      setSubmissions(response.data.data || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load project submissions.'
      )
    } finally {
      setLoading(false)
    }
  }

  loadSubmissions()
}, [])

  const total = submissions.length

  const pending = submissions.filter(
    project => project.status === 'submitted'
  ).length

  const shortlisted = submissions.filter(
    project => project.status === 'shortlisted'
  ).length

  const rejected = submissions.filter(
    project => project.status === 'rejected'
  ).length

  const domains = [
    ...new Set(submissions.map(project => project.domain).filter(Boolean))
  ]

  const filteredSubmissions = submissions.filter(project => {
    const studentName = project.studentId?.name || ''
    const title = project.projectTitle || ''

    const matchesSearch =
      title.toLowerCase().includes(search.toLowerCase()) ||
      studentName.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'all' || project.status === statusFilter

    const matchesDomain =
      domainFilter === 'all' || project.domain === domainFilter

    return matchesSearch && matchesStatus && matchesDomain
  })

  const formatStatus = status => {
    return status.replace('_', ' ')
  }

  return (
    <div className="lecturer-dashboard">

      {/* PAGE HEADER */}
      <div className="lecturer-header">
        <div>
          <p className="lecturer-eyebrow">
            KSCST STUDENT PROJECT PROGRAMME
          </p>
          <h1>Lecturer Dashboard</h1>
          <p>
            Review student submissions and manage project evaluations.
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchSubmissions}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <section className="lecturer-stats">

        <div className="lecturer-stat-card">
          <span className="stat-symbol">▤</span>
          <p>Total Submissions</p>
          <h2>{total}</h2>
          <small>All submitted projects</small>
        </div>

        <div className="lecturer-stat-card">
          <span className="stat-symbol pending-symbol">◷</span>
          <p>Pending Reviews</p>
          <h2>{pending}</h2>
          <small>Awaiting lecturer decision</small>
        </div>

        <div className="lecturer-stat-card">
          <span className="stat-symbol approved-symbol">✓</span>
          <p>Shortlisted</p>
          <h2>{shortlisted}</h2>
          <small>Projects shortlisted</small>
        </div>

        <div className="lecturer-stat-card">
          <span className="stat-symbol rejected-symbol">✕</span>
          <p>Rejected</p>
          <h2>{rejected}</h2>
          <small>Projects rejected</small>
        </div>

      </section>

      {/* SUBMISSIONS */}
      <section className="lecturer-panel">

        <div className="lecturer-panel-heading">
          <div>
            <h2>Project Submissions</h2>
            <p>View and review projects submitted by students.</p>
          </div>

          <span className="submission-count">
            {filteredSubmissions.length} Projects
          </span>
        </div>

        {/* FILTERS */}
        <div className="lecturer-filters">

          <input
            type="text"
            placeholder="Search by project or student..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="needs_revision">Needs Revision</option>
          </select>

          <select
            value={domainFilter}
            onChange={e => setDomainFilter(e.target.value)}
          >
            <option value="all">All Domains</option>

            {domains.map(domain => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </select>

        </div>

        {/* TABLE */}
        {loading ? (
          <div className="lecturer-message">
            Loading project submissions...
          </div>
        ) : error ? (
          <div className="lecturer-error">
            {error}
            <button onClick={fetchSubmissions}>Try Again</button>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="lecturer-message">
            No project submissions found.
          </div>
        ) : (
          <div className="lecturer-table-wrapper">
            <table className="lecturer-table">

              <thead>
                <tr>
                  <th>Project Details</th>
                  <th>Student</th>
                  <th>Department</th>
                  <th>Domain</th>
                  <th>Matching Score</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredSubmissions.map(project => (
                  <tr key={project._id}>

                    <td>
                      <Link
                        to={`/lecturer/submissions/${project._id}`}
                        className="clickable-project"
                        >
                        {project.projectTitle}
                        </Link>
                      <small>
                        {project.programmeId?.programmeName || 'N/A'}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {project.studentId?.name || 'Unknown'}
                      </strong>
                      <small>
                        {project.studentId?.studentProfile?.usn || 'N/A'}
                      </small>
                    </td>

                    <td>
                      {project.departmentId?.departmentCode || 'N/A'}
                    </td>

                    <td>{project.domain}</td>

                    <td>
                      <strong className="matching-score">
                        {project.assessment?.matchingPercentage ?? 0}%
                      </strong>
                    </td>

                    <td>
                      <span className={`project-status ${project.status}`}>
                        {formatStatus(project.status)}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>

      <footer className="lecturer-footer">
        KSCST Student Project Funding Assessment Portal
        <span>Preliminary theme matching does not guarantee funding.</span>
      </footer>

    </div>
  )
}

export default LecturerDashboard
