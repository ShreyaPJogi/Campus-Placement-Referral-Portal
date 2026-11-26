const { PDFParse } = require('pdf-parse');

const SKILLS = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'C#',
  'C',
  'React',
  'Node.js',
  'Express.js',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'SQL',
  'HTML',
  'CSS',
  'Tailwind CSS',
  'Angular',
  'Vue.js',
  'Next.js',
  'REST API',
  'GraphQL',
  'Git',
  'GitHub',
  'Docker',
  'Kubernetes',
  'AWS',
  'Azure',
  'Linux',
  'Redis',
  'Firebase',
  'PHP',
  'Go',
  'Ruby',
  'Django',
  'Flask',
  'Spring Boot',
  'Machine Learning',
  'TensorFlow',
  'PyTorch',
  'Pandas',
  'NumPy',
  'Figma',
  'Jest',
  'Cypress',
];

function extractSkills(text) {
  const found = [];
  for (const skill of SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ending = skill === 'C' ? '(?![+#a-z0-9])' : '(?=$|[^a-z0-9])';
    const expression = new RegExp(`(^|[^a-z0-9])${escaped}${ending}`, 'i');
    if (expression.test(text)) found.push(skill);
  }
  return found;
}

async function extractPdfText(buffer) {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return String(result.text || '').trim();
  } finally {
    await parser.destroy();
  }
}

module.exports = { extractPdfText, extractSkills };
