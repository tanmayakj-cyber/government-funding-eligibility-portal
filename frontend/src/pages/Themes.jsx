
import kscstThemes from '../data/kscstThemes'
import '../styles/Themes.css'

function Themes() {
  return (
    <div className="themes-page">
      <div className="themes-header">
        <p>Student Workspace / KSCST Themes</p>
        <h1>KSCST Project Themes</h1>
        <p>
          Explore the 19 broad indicative themes of the
          Student Project Programme, 50th Series (2026–27).
        </p>
      </div>

      <div className="themes-count">
        <strong>{kscstThemes.length}</strong>
        <span>Broad Indicative Themes</span>
      </div>

      <div className="themes-grid">
        {kscstThemes.map((theme) => (
          <div className="theme-card" key={theme.id}>
            <div className="theme-number">
              {String(theme.id).padStart(2, '0')}
            </div>

            <h2>{theme.name}</h2>

            <p>{theme.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Themes
