
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Register() {
  const navigate = useNavigate()

  const [departments, setDepartments] = useState([])

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    usn: '',
    departmentId: '',
    semester: '',
    phone: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Fetch departments
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get('/student/departments')

        const data = response.data.data

        setDepartments(Array.isArray(data) ? data : [])
      } catch {
        setError('Unable to load departments. Please refresh the page.')
      }
    }

    fetchDepartments()
  }, [])

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  // Handle registration
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const registrationData = {
        ...form,
        semester: form.semester
          ? Number(form.semester)
          : undefined
      }

      await api.post('/auth/register', registrationData)

      alert('Registration successful! Please log in.')
      navigate('/login')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card register-card">

        <h1>Create Account</h1>
        <p>Register for the KSCST Student Portal</p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            minLength="6"
            required
          />

          <label>USN</label>
          <input
            name="usn"
            value={form.usn}
            onChange={handleChange}
            placeholder="Enter your USN"
            required
          />

          <label>Department</label>
          <select
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>

            {departments.map((department) => (
              <option
                key={department._id}
                value={department._id}
              >
                {department.departmentCode} - {department.departmentName}
              </option>
            ))}
          </select>

          <label>Semester</label>
          <input
            type="number"
            name="semester"
            value={form.semester}
            onChange={handleChange}
            placeholder="Enter semester"
            min="1"
            max="8"
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Create Account'}
          </button>

        </form>

        <p className="auth-link">
          Already registered? <Link to="/login">Login here</Link>
        </p>

      </div>
    </div>
  )
}

export default Register
