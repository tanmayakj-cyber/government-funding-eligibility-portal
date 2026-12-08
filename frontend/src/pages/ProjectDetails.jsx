
import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../services/api'
import '../styles/ProjectDetails.css'

function ProjectDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [assessment, setAssessment] = useState(null)
  const [reviews, setReviews] = useState([])
  const [remarks, setRemarks] = useState('')
  const [decision, setDecision] = useState('shortlisted')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Fetch project details
  const fetchProjectDetails = useCallback(async () => {
    try {
      setError('')

      const response = await api.get(`/lecturer/submissions/${id}`)

      const data = response.data.data
      const projectData = data.project || data.submission || data

      setProject(projectData)
      setAssessment(data.assessment || projectData.assessment || null)
      setReviews(data.reviews || projectData.reviews || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load project details.'
      )
    } finally {
      setLoading(false)
    }
  }, [id])

  // Load project details when ID changes
  // Load project details when ID changes
useEffect(() => {
  let ignore = false

  const loadProjectDetails = async () => {
    try {
      setError('')

      const response = await api.get(`/lecturer/submissions/${id}`)

      if (ignore) return

      const data = response.data.data
      const projectData = data.project || data.submission || data

      setProject(projectData)
      setAssessment(data.assessment || projectData.assessment || null)
      setReviews(data.reviews || projectData.reviews || [])
    } catch (err) {
      if (!ignore) {
        setError(
          err.response?.data?.message ||
          'Unable to load project details.'
        )
      }
    } finally {
      if (!ignore) {
        setLoading(false)
      }
    }
  }

  loadProjectDetails()

  return () => {
    ignore = true
  }
}, [id])

  // Handle lecturer evaluation
  const handleReview = async (e) => {
    e.preventDefault()

    if (!remarks.trim()) {
      setError('Please enter remarks before submitting your evaluation.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      await api.patch(`/lecturer/submissions/${id}/review`, {
        decision,
        remarks: remarks.trim()
      })

      setMessage('Project evaluation submitted successfully.')
      setRemarks('')

      await fetchProjectDetails()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit project evaluation.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="details-message">
        Loading project details...
      </div>
    )
  }

  if (error && !project) {
    return (
      <div className="details-message details-error">
        {error}
        <button onClick={() => navigate('/lecturer')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  if (!project) return null

  const student = project.studentId || {}
  const department = project.departmentId || {}
  const programme = project.programmeId || {}

  const matchedThemes = assessment?.matchedThemes || []
  const unmatchedThemes = assessment?.unmatchedThemes || []

  return (
    <div className="project-details-page">

      <button
        className="back-button"
        onClick={() => navigate('/lecturer')}
      >
        ← Back to Dashboard
      </button>

      <div className="details-header">
        <div>
          <p className="details-eyebrow">PROJECT EVALUATION</p>
          <h1>{project.projectTitle}</h1>
          <p>Review project information and automated theme assessment.</p>
        </div>

        <span className={`project-status ${project.status}`}>
          {project.status.replace('_', ' ')}
        </span>
      </div>

      {error && <div className="details-error">{error}</div>}
      {message && <div className="details-success">{message}</div>}

      {/* STUDENT INFORMATION */}
      <section className="details-card">
        <h2>Student Information</h2>

        <div className="details-grid">
          <div>
            <label>Student Name</label>
            <p>{student.name || 'N/A'}</p>
          </div>

          <div>
            <label>Email</label>
            <p>{student.email || 'N/A'}</p>
          </div>

          <div>
            <label>USN</label>
            <p>{student.studentProfile?.usn || 'N/A'}</p>
          </div>

          <div>
            <label>Semester</label>
            <p>{student.studentProfile?.semester || 'N/A'}</p>
          </div>

          <div>
            <label>Department</label>
            <p>{department.departmentName || 'N/A'}</p>
          </div>

          <div>
            <label>Phone</label>
            <p>{student.studentProfile?.phone || 'N/A'}</p>
          </div>
        </div>
      </section>

      {/* PROJECT INFORMATION */}
      <section className="details-card">
        <h2>Project Information</h2>

        <div className="details-grid">
          <div>
            <label>Project Title</label>
            <p>{project.projectTitle}</p>
          </div>

          <div>
            <label>Domain</label>
            <p>{project.domain || 'N/A'}</p>
          </div>

          <div>
            <label>Department Code</label>
            <p>{department.departmentCode || 'N/A'}</p>
          </div>

          <div>
            <label>Programme</label>
            <p>{programme.programmeName || 'N/A'}</p>
          </div>
        </div>

        <div className="problem-statement">
          <label>Problem Statement</label>
          <p>
            {project.problemStatement || 'No problem statement available.'}
          </p>
        </div>

        <div className="team-section">
          <h3>Team Members</h3>

          {project.teamMembers?.length ? (
            <div className="team-list">
              {project.teamMembers.map((member, index) => (
                <div
                  className="team-member"
                  key={`${member.usn}-${index}`}
                >
                  <strong>{member.name}</strong>
                  <span>{member.usn}</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No additional team members.</p>
          )}
        </div>
      </section>

      {/* AUTOMATED ASSESSMENT */}
      <section className="details-card">
        <h2>Automated Theme Assessment</h2>

        <div className="overall-score">
          <div>
            <label>Overall Matching Percentage</label>
            <h3>{assessment?.matchingPercentage ?? 0}%</h3>
          </div>

          <span>Preliminary keyword-based assessment</span>
        </div>

        <div className="theme-columns">

          <div>
            <h3>Matched Themes ({matchedThemes.length})</h3>

            {matchedThemes.length ? (
              matchedThemes.map(theme => (
                <div
                  className="theme-result matched-theme"
                  key={theme.themeId}
                >
                  <div>
                    <strong>{theme.themeName}</strong>
                    <span>{theme.matchPercentage}% match</span>
                  </div>

                  <div className="theme-progress">
                    <div
                      style={{ width: `${theme.matchPercentage}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p>No matching themes identified.</p>
            )}
          </div>

          <div>
            <h3>Unmatched Themes ({unmatchedThemes.length})</h3>

            {unmatchedThemes.length ? (
              unmatchedThemes.map(theme => (
                <div
                  className="theme-result unmatched-theme"
                  key={theme.themeId}
                >
                  {theme.themeName}
                </div>
              ))
            ) : (
              <p>No unmatched themes.</p>
            )}
          </div>

        </div>

        <p className="assessment-summary">
          {assessment?.assessmentSummary ||
            'No assessment summary available.'}
        </p>

        <p className="assessment-note">
          This is a preliminary automated theme-matching result and does not
          determine official KSCST funding eligibility.
        </p>
      </section>

      {/* PREVIOUS REVIEWS */}
      <section className="details-card">
        <h2>Previous Evaluation Remarks</h2>

        {reviews.length ? (
          reviews.map(review => (
            <div className="review-entry" key={review._id}>
              <strong>{review.lecturerId?.name || 'Lecturer'}</strong>
              <span>{review.decision.replace('_', ' ')}</span>
              <p>{review.remarks}</p>
            </div>
          ))
        ) : (
          <p>No previous evaluations recorded.</p>
        )}
      </section>

      {/* EVALUATION FORM */}
      <section className="details-card evaluation-card">
        <h2>Submit Evaluation</h2>
        <p>Review the project and provide your decision and remarks.</p>

        <form onSubmit={handleReview}>
          <label htmlFor="decision">Evaluation Decision</label>

          <select
            id="decision"
            value={decision}
            onChange={e => setDecision(e.target.value)}
          >
            <option value="shortlisted">Shortlist</option>
            <option value="rejected">Reject</option>
            <option value="needs_revision">Request Revision</option>
          </select>

          <label htmlFor="remarks">Lecturer Remarks</label>

          <textarea
            id="remarks"
            rows="5"
            placeholder="Enter your evaluation remarks..."
            value={remarks}
            onChange={e => setRemarks(e.target.value)}
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Submitting...' : 'Submit Evaluation'}
          </button>
        </form>
      </section>

    </div>
  )
}

export default ProjectDetails
