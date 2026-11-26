const assert = require('node:assert/strict');
const test = require('node:test');
const { extractPdfText, extractSkills } = require('../services/resumeParser');

function createPdf(content) {
  const stream = `BT /F1 14 Tf 50 100 Td (${content}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1200 200] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf);
}

test('extracts actual text from a PDF buffer', async () => {
  const text = await extractPdfText(createPdf('Skills: JavaScript, React, Node.js, MongoDB'));
  assert.match(text, /JavaScript, React, Node\.js, MongoDB/);
});

test('matches skill names without substring false positives', () => {
  assert.deepEqual(
    extractSkills('C++, C# and JavaScript.'),
    ['JavaScript', 'C++', 'C#']
  );
});
