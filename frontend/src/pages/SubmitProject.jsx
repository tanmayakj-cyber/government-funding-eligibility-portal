
import { useState } from 'react'
import { matchThemes } from '../utils/themeMatching'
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
    teamMembers: ['']
  }

  const [formData, setFormData] = useState(initialFormData)
  const [assessment, setAssessment] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleMemberChange = (index, value) => {
    const updatedMembers = [...formData.teamMembers]
    updatedMembers[index] = value

    setFormData({
      ...formData,
      teamMembers: updatedMembers
    })
  }

  const addMember = () => {
    if (formData.teamMembers.length < 4) {
      setFormData({
        ...formData,
        teamMembers: [...formData.teamMembers, '']
      })
    }
  }

  const removeMember = (index) => {
    const updatedMembers = formData.teamMembers.filter(
      (_, i) => i !== index
    )

    setFormData({
      ...formData,
      teamMembers: updatedMembers
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const result = matchThemes(formData)

    setAssessment(result)

    console.log('Project submission:', formData)
    console.log('Theme assessment:', result)
  }

  const handleReset = () => {
    setFormData(initialFormData)
    setAssessment(null)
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

      <form onSubmit={handleSubmit}>

        <section className="form-section">
          <h2>Student Information</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Student Name *</label>
              <input
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                placeholder="Enter your full name"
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
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              >
                <option value="Computer Science and Engineering">
                  Computer Science and Engineering
                </option>
                <option value="Information Science and Engineering">
                  Information Science and Engineering
                </option>
                <option value="Artificial Intelligence and Machine Learning">
                  Artificial Intelligence and Machine Learning
                </option>
                <option value="Electronics and Communication Engineering">
                  Electronics and Communication Engineering
                </option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Academic Year *</label>
              <input
                name="academicYear"
                value={formData.academicYear}
                onChange={handleChange}
                placeholder="Example: 2026-27"
                required
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h2>Project Information</h2>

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
            A maximum of four students are allowed per team according to the poster.
          </p>

          {formData.teamMembers.map((member, index) => (
            <div className="member-row" key={index}>
              <div className="form-group">
                <label>Team Member {index + 1} Name</label>
                <input
                  value={member}
                  onChange={(e) =>
                    handleMemberChange(index, e.target.value)
                  }
                  placeholder="Enter team member name"
                />
              </div>

              {index > 0 && (
                <button
                  type="button"
                  className="remove-member"
                  onClick={() => removeMember(index)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          {formData.teamMembers.length < 4 && (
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
          >
            Clear Form
          </button>

          <button type="submit" className="submit-btn">
            Assess Project →
          </button>
        </div>

      </form>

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
            assessment.matchedThemes.map((theme) => (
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

          {assessment.unmatchedThemes.map((theme) => (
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

