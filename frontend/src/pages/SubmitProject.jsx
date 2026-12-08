
import { useEffect, useState } from 'react'
import { matchThemes } from '../utils/themeMatching'
import api from '../services/api'
import '../styles/SubmitProject.css'

function SubmitProject() {
  const initialFormData = {
    studentName: '',
    usn: '',
    department: 'Computer Science and Engineering',
    academicYear: '',
    projectTitle: '',
    domain: '',
    problemStatement: '',
    teamMembers: [],
    programmeId: ''
  }

  const [formData, setFormData] = useState(initialFormData)
  const [assessment, setAssessment] = useState(null)
  const [programmes, setProgrammes] = useState([])
  const [departmentId, setDepartmentId] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setLoading(true)

        const [userResponse, programmeResponse, departmentResponse] =
          await Promise.all([
            api.get('/auth/me'),
            api.get('/student/programmes'),
            api.get('/student/departments')
          ])

        const user = userResponse.data?.data
        const programmeList = programmeResponse.data?.data || []
        const departmentList = departmentResponse.data?.data || []

        if (!user) {
          throw new Error('Student profile was not returned by the server.')
        }

        const userDepartment = user.departmentId

        let resolvedDepartmentId = ''
        let departmentName = ''

        if (userDepartment && typeof userDepartment === 'object') {
          resolvedDepartmentId = userDepartment._id || ''
          departmentName =
            userDepartment.departmentName || user.department || ''
        } else if (
          typeof userDepartment === 'string' &&
          /^[a-f\d]{24}$/i.test(userDepartment)
        ) {
          resolvedDepartmentId = userDepartment
        }

        if (!departmentName) {
          departmentName =
            typeof user.department === 'object'
              ? user.department?.departmentName || ''
              : user.department || ''
        }

        // If the profile contains a department name instead of its ID,
        // find the corresponding MongoDB department record.
        if (!resolvedDepartmentId && departmentName) {
          const matchingDepartment = departmentList.find(
            department =>
              department.departmentName?.toLowerCase() ===
              departmentName.toLowerCase()
          )

          resolvedDepartmentId = matchingDepartment?._id || ''
        }

        // Also try matching by department code if available.
        if (!resolvedDepartmentId && user.departmentCode) {
          const matchingDepartment = departmentList.find(
            department =>
              department.departmentCode?.toLowerCase() ===
              user.departmentCode.toLowerCase()
          )

          resolvedDepartmentId = matchingDepartment?._id || ''
          departmentName =
            matchingDepartment?.departmentName || departmentName
        }

        setDepartmentId(resolvedDepartmentId)
        setProgrammes(Array.isArray(programmeList) ? programmeList : [])

        setFormData(prev => ({
          ...prev,
          studentName: user.name || '',
          usn: user.usn || '',
          department: departmentName || prev.department
        }))

      } catch (error) {
        console.error('Error loading form data:', error)
        console.error('API error:', error.response?.data)

        setMessage(
          error.response?.data?.message ||
          error.message ||
          'Unable to load student information.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadFormData()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    if (name === 'projectTitle' || name === 'problemStatement' || name === 'domain') {
      setAssessment(null)
    }
  }

  const handleMemberChange = (index, field, value) => {
    const updatedMembers = [...formData.teamMembers]

    updatedMembers[index] = {
      ...updatedMembers[index],
      [field]: value
    }

    setFormData(prev => ({
      ...prev,
      teamMembers: updatedMembers
    }))
  }

  const addMember = () => {
    // The submitting student is already counted as one member.
    // The backend allows a maximum of three additional members.
    if (formData.teamMembers.length < 3) {
      setFormData(prev => ({
        ...prev,
        teamMembers: [
          ...prev.teamMembers,
          { name: '', usn: '', email: '' }
        ]
      }))
    }
  }

  const removeMember = (index) => {
    setFormData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setAssessment(null)

    if (!formData.programmeId) {
      setMessage('Please select a KSCST programme.')
      return
    }

    if (!departmentId) {
      setMessage(
        'Your department ID could not be identified. Please check your student profile or department database.'
      )
      return
    }

    if (formData.projectTitle.trim().length < 5) {
      setMessage('Project title must contain at least 5 characters.')
      return
    }

    if (formData.problemStatement.trim().length < 20) {
      setMessage('Problem statement must contain at least 20 characters.')
      return
    }

    if (formData.domain.trim().length < 2) {
      setMessage('Please select a valid project domain.')
      return
    }

    if (formData.teamMembers.length > 3) {
      setMessage('You can add a maximum of three additional team members.')
      return
    }

    const validTeamMembers = []

    for (const member of formData.teamMembers) {
      if (!member.name?.trim() || !member.usn?.trim()) {
        setMessage('Please enter both name and USN for every team member.')
        return
      }

      validTeamMembers.push({
        name: member.name.trim(),
        usn: member.usn.trim(),
        ...(member.email?.trim()
          ? { email: member.email.trim() }
          : {})
      })
    }

    const projectData = {
      programmeId: formData.programmeId,
      projectTitle: formData.projectTitle.trim(),
      problemStatement: formData.problemStatement.trim(),
      domain: formData.domain.trim(),
      departmentId,
      teamMembers: validTeamMembers
    }

    try {
      setSubmitting(true)

      // Submit the project to the authenticated backend.
      const response = await api.post('/student/projects', projectData)

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || 'Project submission failed.'
        )
      }

      // Display the preliminary frontend assessment.
      const result = matchThemes(formData)
      setAssessment(result)

      setMessage(
        'Project submitted successfully! Your project has been saved.'
      )

      console.log('Submitted project:', response.data.data?.project)
      console.log('Backend assessment:', response.data.data?.assessment)

    } catch (error) {
      console.error('Project submission error:', error)
      console.error('Server response:', error.response?.data)

      setMessage(
        error.response?.data?.message ||
        error.message ||
        'Unable to submit your project. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    setFormData({
      ...initialFormData,
      studentName: formData.studentName,
      usn: formData.usn,
      department: formData.department
    })

    setAssessment(null)
    setMessage('')
  }

  return (
    <div className="submission-page">

      <div className="submission-header">
        <p>Student Workspace / Submit Project</p>
        <h1>Project Submission</h1>
        <p>
          Enter your project details for preliminary KSCST theme assessment.
        </p>
      </div>

      {loading ? (
        <p>Loading student information...</p>
      ) : (
        <form onSubmit={handleSubmit}>

          <section className="form-section">
            <h2>Student Information</h2>

            <div className="form-grid">

              <div className="form-group">
                <label>Student Name *</label>
                <input
                  name="studentName"
                  value={formData.studentName}
                  readOnly
                  required
                />
              </div>

              <div className="form-group">
                <label>USN *</label>
                <input
                  name="usn"
                  value={formData.usn}
                  onChange={handleChange}
                  placeholder="Enter your USN"
                  required
                />
              </div>

              <div className="form-group">
                <label>Department *</label>
                <input
                  value={formData.department}
                  readOnly
                />
              </div>

              <div className="form-group">
                <label>Academic Year</label>
                <input
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                  placeholder="Example: 2026-27"
                />
              </div>

            </div>
          </section>

          <section className="form-section">
            <h2>Project Information</h2>

            <div className="form-group">
              <label>KSCST Programme *</label>

              <select
                name="programmeId"
                value={formData.programmeId}
                onChange={handleChange}
                required
              >
                <option value="">Select programme</option>

                {programmes.map(programme => (
                  <option
                    key={programme._id}
                    value={programme._id}
                  >
                    {programme.programmeName}
                    {programme.academicYear
                      ? ` - ${programme.academicYear}`
                      : ''}
                  </option>
                ))}
              </select>

              {programmes.length === 0 && (
                <p>No active programmes are currently available.</p>
              )}
            </div>

            <div className="form-group">
              <label>Project Title *</label>
              <input
                name="projectTitle"
                value={formData.projectTitle}
                onChange={handleChange}
                placeholder="Enter your project title"
                required
              />
            </div>

            <div className="form-group">
              <label>Project Domain *</label>

              <select
                name="domain"
                value={formData.domain}
                onChange={handleChange}
                required
              >
                <option value="">Select project domain</option>
                <option value="Artificial Intelligence and Data Science">
                  Artificial Intelligence and Data Science
                </option>
                <option value="Healthcare and Biomedical Engineering">
                  Healthcare and Biomedical Engineering
                </option>
                <option value="Agriculture and Food Security">
                  Agriculture and Food Security
                </option>
                <option value="Environment and Water Resources">
                  Environment and Water Resources
                </option>
                <option value="Renewable Energy">
                  Renewable Energy
                </option>
                <option value="IoT and Electronics">
                  IoT and Electronics
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Project Problem Statement *</label>

              <textarea
                name="problemStatement"
                value={formData.problemStatement}
                onChange={handleChange}
                placeholder="Describe the problem your project aims to solve..."
                rows="6"
                required
              />
            </div>
          </section>

          <section className="form-section">
            <h2>Team Information</h2>

            <p className="section-description">
              The submitting student is counted as the team leader.
              You can add up to three additional team members.
            </p>

            {formData.teamMembers.map((member, index) => (
              <div className="member-row" key={index}>

                <div className="form-group">
                  <label>Team Member {index + 2} Name *</label>
                  <input
                    value={member.name}
                    onChange={e =>
                      handleMemberChange(index, 'name', e.target.value)
                    }
                    placeholder="Enter team member name"
                  />
                </div>

                <div className="form-group">
                  <label>Team Member {index + 2} USN *</label>
                  <input
                    value={member.usn}
                    onChange={e =>
                      handleMemberChange(index, 'usn', e.target.value)
                    }
                    placeholder="Enter team member USN"
                  />
                </div>

                <div className="form-group">
                  <label>Team Member Email</label>
                  <input
                    type="email"
                    value={member.email}
                    onChange={e =>
                      handleMemberChange(index, 'email', e.target.value)
                    }
                    placeholder="Enter email (optional)"
                  />
                </div>

                <button
                  type="button"
                  className="remove-member"
                  onClick={() => removeMember(index)}
                >
                  Remove
                </button>

              </div>
            ))}

            {formData.teamMembers.length < 3 && (
              <button
                type="button"
                className="add-member"
                onClick={addMember}
              >
                + Add Team Member
              </button>
            )}

          </section>

          <div className="form-actions">

            <button
              type="button"
              className="reset-btn"
              onClick={handleReset}
              disabled={submitting}
            >
              Clear Form
            </button>

            <button
              type="submit"
              className="submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Project & Assess →'}
            </button>

          </div>

        </form>
      )}

      {message && (
        <p className="assessment-note" role="status">
          {message}
        </p>
      )}

      {assessment && (
        <section className="form-section assessment-results">

          <h2>Project Theme Assessment</h2>

          <p>
            Matching is based on keywords in your project title,
            problem statement and selected domain.
          </p>

          <h3>
            Matched Themes ({assessment.matchedThemes.length})
          </h3>

          {assessment.matchedThemes.length > 0 ? (
            assessment.matchedThemes.map(theme => (
              <div className="theme-result" key={theme.themeId}>
                <strong>{theme.themeName}</strong>
                <p>
                  Matched keywords: {theme.matchedKeywords.join(', ')}
                </p>
              </div>
            ))
          ) : (
            <p>No keyword matches found.</p>
          )}

          <h3>
            Unmatched Themes ({assessment.unmatchedThemes.length})
          </h3>

          {assessment.unmatchedThemes.map(theme => (
            <div className="theme-result unmatched" key={theme.themeId}>
              {theme.themeName}
            </div>
          ))}

          <p className="assessment-note">
            This is a preliminary keyword-based assessment,
            not an official KSCST eligibility decision.
          </p>

        </section>
      )}

    </div>
  )
}

export default SubmitProject
