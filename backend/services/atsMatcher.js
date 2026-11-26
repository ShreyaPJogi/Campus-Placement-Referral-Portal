function normalizeSkill(skill) {
  return String(skill || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function matchResumeSkills(resumeSkills, requiredSkills) {
  const resumeSkillSet = new Set((resumeSkills || []).map(normalizeSkill).filter(Boolean));
  const normalizedRequirements = [];
  const seenRequirements = new Set();

  for (const skill of requiredSkills || []) {
    const normalized = normalizeSkill(skill);
    if (!normalized || seenRequirements.has(normalized)) continue;
    seenRequirements.add(normalized);
    normalizedRequirements.push({ label: String(skill).trim(), normalized });
  }

  const matchedSkills = [];
  const missingSkills = [];
  for (const requirement of normalizedRequirements) {
    if (resumeSkillSet.has(requirement.normalized)) matchedSkills.push(requirement.label);
    else missingSkills.push(requirement.label);
  }

  const atsScore = normalizedRequirements.length
    ? Number(((matchedSkills.length / normalizedRequirements.length) * 100).toFixed(2))
    : 0;

  return { atsScore, matchedSkills, missingSkills };
}

module.exports = { matchResumeSkills, normalizeSkill };
