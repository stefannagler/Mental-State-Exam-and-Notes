#!/usr/bin/env node
/**
 * Builds a standalone fillable MSE PDF matching mental-state-exam.html detail.
 * Usage: npm install && npm run generate-pdf
 */
const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

/** Mirrors each .question-group (and clinical summary) from mental-state-exam.html */
const GROUPS = [
  {
    section: '1. Appearance',
    tag: 'OBSERVE',
    question: 'How does the client present physically?',
    bullets: [
      'General appearance (grooming, hygiene, dress)',
      'Age appearance relative to stated age',
      'Physical health indicators',
      'Notable physical characteristics or abnormalities',
      'Eye contact and facial expressions',
    ],
    field: 'appearance',
    placeholder: 'Document observations here...',
  },
  {
    section: '2. Behavior & Psychomotor Activity',
    tag: 'OBSERVE',
    question: 'How is the client behaving during the session?',
    bullets: [
      'Motor activity level (normal, agitated, retarded, restless)',
      'Gait and posture',
      'Abnormal movements (tremors, tics, mannerisms)',
      'Level of cooperation and rapport',
      'Response to examiner',
    ],
    field: 'behavior',
    placeholder: 'Document observations here...',
  },
  {
    section: '3. Speech & Language',
    tag: 'OBSERVE & ASK',
    question: 'How does the client communicate verbally?',
    bullets: [
      'Rate (pressured, slow, normal)',
      'Volume (loud, soft, normal)',
      'Tone and articulation',
      'Spontaneity and productivity',
      'Language abnormalities (neologisms, word salad, echolalia)',
    ],
    field: 'speech',
    placeholder: 'Document observations here...',
  },
  {
    section: '4. Mood & Affect',
    tag: 'ASK',
    question: 'How have you been feeling lately?',
    bullets: [
      "Subjective mood (client's description in their own words)",
      'Duration and stability of mood',
    ],
    note: 'Mood: Sustained emotional state reported by the client',
    field: 'mood',
    placeholder: "Document client's reported mood...",
  },
  {
    section: '4. Mood & Affect',
    tag: 'OBSERVE',
    question: 'What affect do you observe?',
    bullets: [
      'Quality (euthymic, depressed, anxious, irritable, euphoric, angry)',
      'Range (full, restricted, blunted, flat)',
      'Appropriateness to content',
      'Stability and reactivity',
      'Congruence with stated mood',
    ],
    note: 'Affect: Observable emotional expression and reactivity',
    field: 'affect',
    placeholder: 'Document observed affect...',
  },
  {
    section: '5. Thought Process',
    tag: 'OBSERVE',
    question: 'How does the client organize and express their thoughts?',
    bullets: [
      'Organization (logical, goal-directed vs. disorganized)',
      'Flow (circumstantial, tangential, loose associations, flight of ideas)',
      'Blocking or thought withdrawal',
      'Perseveration or repetition',
      'Coherence and relevance',
    ],
    field: 'thought_process',
    placeholder: 'Document thought process observations...',
  },
  {
    section: '6. Thought Content',
    tag: 'ASK',
    question: 'Have you been worrying about anything in particular?',
    bullets: [
      'Preoccupations or ruminations',
      'Obsessions or compulsions',
      'Phobias or fears',
    ],
    field: 'thought_content_worry',
    placeholder: 'Document concerns and preoccupations...',
  },
  {
    section: '6. Thought Content',
    tag: 'ASK - CRITICAL',
    question: 'Have you had any thoughts about harming yourself or ending your life?',
    bullets: [
      'Suicidal ideation (passive vs. active)',
      'Intent and plan',
      'Means and access',
      'Protective factors',
    ],
    note: 'Safety Assessment: If suicidal ideation is present, conduct thorough risk assessment and implement appropriate safety measures.',
    field: 'thought_content_suicide',
    placeholder: 'Document suicidal ideation assessment...',
  },
  {
    section: '6. Thought Content',
    tag: 'ASK',
    question: 'Have you had any thoughts about harming others?',
    bullets: [
      'Homicidal ideation',
      'Intent, plan, and means',
      'Identified targets',
    ],
    field: 'thought_content_homicide',
    placeholder: 'Document homicidal ideation assessment...',
  },
  {
    section: '6. Thought Content',
    tag: 'ASK',
    question: "Have you had any unusual experiences or beliefs that others don't share?",
    bullets: [
      'Delusions (persecutory, grandiose, referential, somatic, erotomanic)',
      'Ideas of reference',
      'Thought broadcasting, insertion, or withdrawal',
      'Fixity and impact of beliefs',
    ],
    field: 'thought_content_delusions',
    placeholder: 'Document unusual beliefs or delusions...',
  },
  {
    section: '7. Perceptual Disturbances',
    tag: 'ASK',
    question: 'Have you seen, heard, or experienced things that others cannot?',
    bullets: [
      'Auditory hallucinations (voices, sounds)',
      'Visual hallucinations',
      'Tactile, olfactory, or gustatory hallucinations',
      'Illusions or distortions',
      'Depersonalization or derealization',
      'Frequency, content, and impact',
    ],
    field: 'perceptions',
    placeholder: 'Document perceptual disturbances...',
  },
  {
    section: '8. Cognitive Functioning',
    tag: 'ASK & TEST',
    question: "Can you tell me today's date?",
    bullets: [
      'Orientation to time (date, day, year)',
      'Orientation to place (location, city, building)',
      'Orientation to person (self-identity, recognition of others)',
      'Orientation to situation',
    ],
    field: 'orientation',
    placeholder: 'Document orientation assessment...',
  },
  {
    section: '8. Cognitive Functioning',
    tag: 'TEST',
    question: 'Memory Assessment',
    bullets: [
      'Immediate recall: "Repeat these three words: apple, table, penny"',
      'Short-term memory: "Now recall those three words after a few minutes"',
      'Long-term memory: "Where were you born? What did you do yesterday?"',
      'Remote memory: Significant life events',
    ],
    field: 'memory',
    placeholder: 'Document memory assessment results...',
  },
  {
    section: '8. Cognitive Functioning',
    tag: 'TEST',
    question: 'Concentration & Attention',
    bullets: [
      'Serial 7s: "Count backwards from 100 by 7s"',
      'Spell "WORLD" backwards',
      'Digit span (forward and backward)',
      'Sustained attention during interview',
    ],
    field: 'concentration',
    placeholder: 'Document concentration and attention...',
  },
  {
    section: '8. Cognitive Functioning',
    tag: 'ASK',
    question: 'Abstract Thinking',
    bullets: [
      'Proverb interpretation: "What does \'Don\'t cry over spilled milk\' mean?"',
      'Similarities: "How are an apple and an orange alike?"',
      'Differences: "What\'s the difference between a lie and a mistake?"',
    ],
    field: 'abstract',
    placeholder: 'Document abstract thinking assessment...',
  },
  {
    section: '8. Cognitive Functioning',
    tag: 'OBSERVE',
    question: 'General Intellectual Functioning',
    bullets: [
      'Vocabulary and language use',
      'Fund of knowledge',
      'Clinical impression of intelligence',
    ],
    field: 'intellect',
    placeholder: 'Document general intellectual functioning...',
  },
  {
    section: '9. Insight',
    tag: 'ASK',
    question: 'What do you think is causing your current difficulties?',
    bullets: [
      'Awareness of having a mental health condition',
      'Understanding of symptoms and their impact',
      'Attribution of difficulties (internal vs. external)',
      'Denial, partial insight, or full insight',
    ],
    field: 'insight',
    placeholder: 'Document level of insight...',
  },
  {
    section: '10. Judgment',
    tag: 'ASK',
    question: 'What would you do if you found a stamped, addressed envelope on the ground?',
    bullets: [
      'Decision-making capacity',
      'Problem-solving abilities',
      'Social judgment',
      'Safety awareness and risk assessment',
      'Impulse control',
    ],
    field: 'judgment',
    placeholder: 'Document judgment assessment...',
  },
  {
    section: '11. Reliability',
    tag: 'CLINICAL IMPRESSION',
    question: "How reliable is the client's self-report?",
    bullets: [
      'Consistency of information provided',
      'Corroboration with collateral information',
      'Evidence of exaggeration or minimization',
      'Malingering indicators',
      'Overall credibility',
    ],
    field: 'reliability',
    placeholder: 'Document reliability assessment...',
  },
  {
    section: 'Clinical Summary & Recommendations',
    tag: 'SUMMARY',
    question: "Based on the MSE findings, summarize the client's current mental status and provide recommendations for treatment approach or additional interventions needed.",
    bullets: [],
    field: 'summary',
    placeholder: 'Write your clinical summary and recommendations here...',
    tall: true,
  },
];

function wrapText(text, font, size, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(test, size) <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function addTextField(form, page, name, opts) {
  const field = form.createTextField(name);
  if (opts.multiline) field.enableMultiline();
  field.addToPage(page, {
    x: opts.x,
    y: opts.y,
    width: opts.width,
    height: opts.height,
    borderWidth: 1,
    borderColor: rgb(0.5, 0.5, 0.55),
    backgroundColor: rgb(0.99, 0.99, 1),
  });
  return field;
}

(async () => {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const form = pdfDoc.getForm();

  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  const lineGap = 11;

  let page = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;
  let lastSection = null;

  const newPage = () => {
    page = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };

  const ensure = (need) => {
    if (y < margin + need) newPage();
  };

  const drawLines = (lines, opts) => {
    const size = opts.size || 9;
    const usedFont = opts.bold ? bold : font;
    const color = opts.color || rgb(0.2, 0.2, 0.25);
    const indent = opts.indent || 0;
    for (const text of lines) {
      ensure(lineGap + 2);
      page.drawText(text, {
        x: margin + indent,
        y,
        size,
        font: usedFont,
        color,
      });
      y -= opts.leading || lineGap;
    }
  };

  // Header
  drawLines(['Mental State Examination (MSE)'], {
    size: 18, bold: true, leading: 22, color: rgb(0.12, 0.12, 0.18),
  });
  drawLines(['Comprehensive psychological assessment tool'], {
    size: 10, leading: 14, color: rgb(0.35, 0.35, 0.4),
  });
  drawLines([
    'Standalone fillable PDF — same prompts as the HTML form. Edit fields in Preview, Acrobat, or other PDF readers.',
  ], { size: 8, leading: 12, color: rgb(0.4, 0.4, 0.45) });
  y -= 6;

  // About box
  ensure(70);
  page.drawRectangle({
    x: margin,
    y: y - 58,
    width: contentWidth,
    height: 62,
    color: rgb(0.94, 0.96, 1),
    borderColor: rgb(0.4, 0.45, 0.75),
    borderWidth: 1,
  });
  const aboutYStart = y - 12;
  y = aboutYStart;
  drawLines(['About the Mental State Examination'], {
    size: 10, bold: true, leading: 13, color: rgb(0.3, 0.35, 0.7),
  });
  const aboutLines = wrapText(
    'The MSE is a structured assessment of a client\'s current psychological functioning. It provides a systematic evaluation across multiple domains including appearance, behavior, mood, thought processes, cognition, and insight. This examination helps inform treatment planning and track progress over time.',
    font,
    8,
    contentWidth - 16
  );
  drawLines(aboutLines, { size: 8, leading: 10, indent: 4, color: rgb(0.3, 0.3, 0.35) });
  y -= 14;

  // Meta fields
  ensure(70);
  drawLines(['Client / identifier (optional)'], { size: 9, bold: true, leading: 12 });
  addTextField(form, page, 'meta_client', {
    x: margin, y: y - 20, width: contentWidth * 0.55, height: 20,
  });
  page.drawText('Date', {
    x: margin + contentWidth * 0.6, y: y + 12, size: 9, font: bold, color: rgb(0.2, 0.2, 0.25),
  });
  addTextField(form, page, 'meta_date', {
    x: margin + contentWidth * 0.6, y: y - 20, width: contentWidth * 0.4, height: 20,
  });
  y -= 36;
  drawLines(['Clinician (optional)'], { size: 9, bold: true, leading: 12 });
  addTextField(form, page, 'meta_clinician', {
    x: margin, y: y - 20, width: contentWidth, height: 20,
  });
  y -= 36;

  for (const group of GROUPS) {
    const fieldH = group.tall ? 100 : 56;
    const bulletBlock = group.bullets.length * 10;
    const noteBlock = group.note ? 22 : 0;
    const questionLines = wrapText(group.question, bold, 10, contentWidth - 8);
    const estimate =
      (group.section !== lastSection ? 18 : 6) +
      14 +
      questionLines.length * 12 +
      bulletBlock +
      noteBlock +
      fieldH +
      28;

    ensure(Math.min(estimate, pageHeight - margin * 2 - 40));

    if (group.section !== lastSection) {
      y -= 4;
      drawLines([group.section], {
        size: 12, bold: true, leading: 16, color: rgb(0.2, 0.25, 0.55),
      });
      // underline
      page.drawLine({
        start: { x: margin, y: y + 4 },
        end: { x: margin + contentWidth, y: y + 4 },
        thickness: 1,
        color: rgb(0.4, 0.45, 0.75),
      });
      y -= 6;
      lastSection = group.section;
    }

    // Tag
    drawLines([`[${group.tag}]`], {
      size: 8, bold: true, leading: 11, color: rgb(0.55, 0.4, 0.1),
    });

    // Question
    drawLines(questionLines, {
      size: 10, bold: true, leading: 12, color: rgb(0.15, 0.15, 0.2),
    });

    // Bullets
    for (const bullet of group.bullets) {
      const lines = wrapText(`• ${bullet}`, font, 8, contentWidth - 14);
      drawLines(lines, {
        size: 8, leading: 10, indent: 8, color: rgb(0.3, 0.3, 0.35),
      });
    }

    // Clinical note
    if (group.note) {
      y -= 2;
      const noteLines = wrapText(group.note, font, 8, contentWidth - 16);
      const noteH = noteLines.length * 10 + 10;
      ensure(noteH + 4);
      page.drawRectangle({
        x: margin,
        y: y - noteH + 8,
        width: contentWidth,
        height: noteH,
        color: rgb(0.91, 0.96, 0.91),
        borderColor: rgb(0.3, 0.55, 0.35),
        borderWidth: 0.8,
      });
      drawLines(noteLines, {
        size: 8, leading: 10, indent: 6, color: rgb(0.15, 0.4, 0.2),
      });
      y -= 6;
    }

    // Notes field
    y -= 2;
    drawLines([group.placeholder || 'Notes'], {
      size: 7, leading: 9, color: rgb(0.5, 0.5, 0.55),
    });
    ensure(fieldH + 8);
    addTextField(form, page, group.field, {
      x: margin,
      y: y - fieldH,
      width: contentWidth,
      height: fieldH,
      multiline: true,
    });
    y -= fieldH + 14;
  }

  ensure(24);
  drawLines([
    'Educational / clinical documentation aid only. Not a substitute for professional judgment or jurisdictional documentation requirements.',
  ], { size: 7, leading: 9, color: rgb(0.5, 0.5, 0.5) });

  form.updateFieldAppearances(font);

  const out = path.join(__dirname, '..', 'mental-state-exam.pdf');
  fs.writeFileSync(out, await pdfDoc.save());
  console.log('Wrote', out, `(${GROUPS.length} fillable note fields)`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
