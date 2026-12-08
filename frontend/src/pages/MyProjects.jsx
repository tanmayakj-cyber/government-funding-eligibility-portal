
import { useEffect, useState } from 'react'
import api from '../services/api'

function MyProjects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await api.get('/student/projects/my')

        const data = response.data.data

        let projectList = []

        if (Array.isArray(data)) {
          projectList = data
        } else if (Array.isArray(data?.projects)) {
          projectList = data.projects
        }

        setProjects(projectList)
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your projects.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [])

  if (loading) {
    return <div className="page-container">Loading projects...</div>
  }

  if (error) {
    return <div className="page-container error-message">{error}</div>
  }

  return (
    <div className="page-container">
      <h1>My Projects</h1>
      <p>View your submitted project details.</p>

      {projects.length === 0 ? (
        <div className="empty-state">
          <h3>No projects submitted yet</h3>
          <p>Your submitted projects will appear here.</p>
        </div>
      ) : (
        <div className="projects-list">
          {projects.map((project) => (
            <div className="project-card" key={project._id}>
              <h3>{project.projectTitle}</h3>

              <p>{project.problemStatement}</p>

              <p>
                <strong>Domain:</strong> {project.domain || 'Not specified'}
              </p>

              <p>
                <strong>Status:</strong> {project.status || 'Submitted'}
              </p>

              <p>
                <strong>Submitted:</strong>{' '}
                {project.createdAt
                  ? new Date(project.createdAt).toLocaleDateString()
                  : 'Not available'}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MyProjects
