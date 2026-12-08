
import kscstThemes from '../data/kscstThemes'

// Keywords associated with each KSCST theme
const themeKeywords = {
  1: ['agriculture', 'farming', 'crop', 'food', 'farmer', 'irrigation'],
  2: ['water', 'environment', 'pollution', 'wastewater', 'conservation'],
  3: ['renewable', 'solar', 'wind', 'energy', 'green technology'],
  4: ['artificial intelligence', 'ai', 'machine learning', 'data science', 'prediction', 'analytics'],
  5: ['iot', 'internet of things', 'electronics', 'sensor', 'communication'],
  6: ['robotics', 'robot', 'manufacturing', 'automation', 'industrial'],
  7: ['healthcare', 'medical', 'health', 'biomedical', 'hospital', 'patient'],
  8: ['smart city', 'infrastructure', 'urban', 'traffic', 'construction'],
  9: ['material', 'chemical', 'nanotechnology', 'polymer'],
  10: ['biodiversity', 'forest', 'wildlife', 'natural resources', 'ecosystem'],
  11: ['governance', 'public policy', 'government', 'digital society'],
  12: ['entrepreneurship', 'startup', 'innovation', 'business'],
  13: ['education', 'educational technology', 'teaching', 'skill development', 'e-learning', 'online education'],
  14: ['disaster', 'safety', 'emergency', 'risk reduction', 'rescue'],
  15: ['tourism', 'heritage', 'culture', 'historical'],
  16: ['aerospace', 'satellite', 'space', 'aviation'],
  17: ['multidisciplinary', 'interdisciplinary', 'multiple disciplines'],
  18: ['cross cutting', 'interdisciplinary innovation', 'integrated technology'],
  19: ['biofuel', 'bioenergy', 'biomass', 'biogas']
}

export function matchThemes(project) {
  const projectText = `
    ${project.projectTitle || ''}
    ${project.problemStatement || ''}
    ${project.domain || ''}
  `.toLowerCase()

  const results = kscstThemes.map((theme) => {
    const keywords = themeKeywords[theme.id] || []

    const matchedKeywords = keywords.filter((keyword) => {
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp(`\\b${escapedKeyword}\\b`, 'i')
      return regex.test(projectText)
    })

    const score = keywords.length > 0
      ? Math.round((matchedKeywords.length / keywords.length) * 100)
      : 0

    return {
      themeId: theme.id,
      themeName: theme.name,
      score,
      matchedKeywords
    }
  })

  results.sort((a, b) => b.score - a.score)

  const matchedThemes = results.filter((theme) => theme.score > 0)
  const unmatchedThemes = results.filter((theme) => theme.score === 0)

  return {
    matchedThemes,
    unmatchedThemes,
    results
  }
}
