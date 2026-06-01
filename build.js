#!/usr/bin/env node
/**
 * Build script: reads all .md files from answers/
 * and bundles them into js/data.js
 */
const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, 'answers');
const outFile = path.resolve(__dirname, 'js', 'data.js');

const files = fs.readdirSync(srcDir)
  .filter(f => f.endsWith('.md') && f !== '00_Оглавление.md')
  .sort();

const questions = [];

for (const file of files) {
  const content = fs.readFileSync(path.join(srcDir, file), 'utf-8');
  const numMatch = file.match(/^(\d+)_/);
  const id = numMatch ? parseInt(numMatch[1], 10) : 0;

  // Extract title from first heading
  const titleMatch = content.match(/^#\s+\d+\.?\s*(.+)$/m);
  let title = titleMatch ? titleMatch[1].trim() : file.replace(/\.md$/, '').replace(/^\d+_/, '').replace(/_/g, ' ');

  // Extract discipline
  const discMatch = content.match(/\*\*Дисциплина:\*\*\s*(.+)/);
  const discipline = discMatch ? discMatch[1].trim() : '';

  // Extract just the question part (text between header lines and first ## or ---)
  let questionText = '';
  const lines = content.split('\n');
  let pastHeader = false;
  for (const line of lines) {
    const isHeader = line.startsWith('# ') || line.startsWith('**Дисциплина');
    if (!pastHeader && isHeader) {
      pastHeader = true;
      continue;
    }
    if (!pastHeader) continue;
    if (isHeader) continue;
    if (line.startsWith('## ') || line.startsWith('---')) break;
    questionText += line + '\n';
  }
  questionText = questionText.trim();

  questions.push({
    id,
    title,
    discipline,
    question: questionText,
    content: content.trim(),
    file
  });
}

// Generate JS output
const out = `// Auto-generated exam data — DO NOT EDIT
// Generated: ${new Date().toISOString()}
// Questions: ${questions.length}

const EXAM_DATA = ${JSON.stringify(questions, null, 2)};
`;

fs.writeFileSync(outFile, out, 'utf-8');
console.log(`✓ Bundled ${questions.length} questions → js/data.js`);
