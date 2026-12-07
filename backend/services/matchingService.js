
const Theme = require("../models/Theme");
const Assessment = require("../models/Assessment");

const calculateThemeMatches = async (
  projectTitle,
  problemStatement,
  domain,
  submissionId
) => {
  try {
    const projectText = `
      ${projectTitle}
      ${problemStatement}
      ${domain}
    `.toLowerCase();

    // Retrieve active themes
    const themes = await Theme.find({ isActive: true });

    const results = themes.map((theme) => {
      const keywords = theme.keywords || [];

      const matchedKeywords = keywords.filter((keyword) =>
        projectText.includes(keyword.toLowerCase())
      );

      const score =
        keywords.length > 0
          ? Math.round((matchedKeywords.length / keywords.length) * 100)
          : 0;

      return {
        themeId: theme._id,
        themeName: theme.themeName,
        matchPercentage: score,
        matchedKeywords
      };
    });

    // Sort by matching percentage
    results.sort(
      (a, b) => b.matchPercentage - a.matchPercentage
    );

    const matchedThemes = results
      .filter((theme) => theme.matchPercentage > 0)
      .map(({ themeId, themeName, matchPercentage }) => ({
        themeId,
        themeName,
        matchPercentage
      }));

    const unmatchedThemes = results
      .filter((theme) => theme.matchPercentage === 0)
      .map(({ themeId, themeName }) => ({
        themeId,
        themeName
      }));

    // Average matching score across all themes
    // Use the highest theme match as the primary matching score
const overallScore = results.length > 0
  ? results[0].matchPercentage
  : 0;

    const assessmentSummary = matchedThemes.length > 0
  ? `The strongest theme match is ${matchedThemes[0].themeName} with a ${matchedThemes[0].matchPercentage}% keyword match. This is a preliminary theme-matching result and does not guarantee KSCST funding eligibility.`
  : "No matching themes were identified. Please review the project details and selected domain.";
    // Save assessment in MongoDB
    const assessment = await Assessment.create({
      submissionId,
      matchingPercentage: overallScore,
      matchedThemes,
      unmatchedThemes,
      assessmentSummary
    });

    return {
      success: true,
      assessmentId: assessment._id,
      matchingPercentage: overallScore,
      matchedThemes,
      unmatchedThemes,
      assessmentSummary
    };

  } catch (error) {
    console.error("Theme matching error:", error);
    throw error;
  }
};

module.exports = {
  calculateThemeMatches
};
