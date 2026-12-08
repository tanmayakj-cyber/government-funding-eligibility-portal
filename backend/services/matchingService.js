
const Theme = require("../models/Theme");
const Assessment = require("../models/Assessment");

// Escape special characters before creating a regular expression
const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Check whether a keyword exists as a complete word or phrase
const containsKeyword = (text, keyword) => {
  const normalizedKeyword = keyword.trim().toLowerCase();

  if (!normalizedKeyword) {
    return false;
  }

  const escapedKeyword = escapeRegex(normalizedKeyword);

  const pattern = new RegExp(
    `(^|[^a-z0-9])${escapedKeyword}(?=$|[^a-z0-9])`,
    "i"
  );

  return pattern.test(text);
};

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

    const themes = await Theme.find({ isActive: true });

    const results = themes.map((theme) => {
      const keywords = theme.keywords || [];

      const matchedKeywords = keywords.filter((keyword) =>
        containsKeyword(projectText, keyword)
      );

      const score =
        keywords.length > 0
          ? Math.round(
              (matchedKeywords.length / keywords.length) * 100
            )
          : 0;

      return {
        themeId: theme._id,
        themeName: theme.themeName,
        matchPercentage: score,
        matchedKeywords
      };
    });

    results.sort((a, b) => b.matchPercentage - a.matchPercentage);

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

    const overallScore =
      results.length > 0 ? results[0].matchPercentage : 0;

    const assessmentSummary =
      matchedThemes.length > 0
        ? `The strongest theme match is ${matchedThemes[0].themeName} with a ${matchedThemes[0].matchPercentage}% keyword match. This is a preliminary theme-matching result and does not guarantee KSCST funding eligibility.`
        : "No matching themes were identified. Please review the project details and selected domain.";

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

module.exports = { calculateThemeMatches };
