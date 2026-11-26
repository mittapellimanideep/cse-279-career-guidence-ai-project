import { jsPDF } from 'jspdf';
import type { AssessmentInput, CareerProfile, LearningRoadmap } from '../types/career.ts';

export function downloadCareerReportPdf(params: {
  studentName?: string;
  answers: AssessmentInput;
  summaryNote: string;
  recommendations: CareerProfile[];
  roadmaps?: Record<string, LearningRoadmap>;
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxLineWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 52;
    }
  };

  const addWrappedText = (
    text: string,
    fontSize: number,
    color: [number, number, number] = [30, 41, 59],
    fontStyle: 'normal' | 'bold' = 'normal',
    lineSpacing = 1.4
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, maxLineWidth) as string[];
    const step = fontSize * lineSpacing;
    for (const line of lines) {
      ensureSpace(step + 4);
      doc.text(line, margin, y);
      y += step;
    }
  };

  // Header Banner
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text('CareerCompass AI — Career Assessment Report', margin, 38);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(224, 231, 255);
  const dateLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc.text(
    `Prepared for: ${params.studentName || 'Student'}  |  Generated: ${dateLabel}`,
    margin,
    60
  );

  y = 112;

  // Profile Summary
  addWrappedText('1. Student Profile Summary', 14, [30, 58, 138], 'bold');
  y += 4;
  const profileRows = [
    `Education Level: ${params.answers.educationLevel}`,
    `Subjects Enjoyed: ${params.answers.favoriteSubjects.join(', ')}`,
    `Strongest Skills: ${params.answers.strongestSkills.join(', ')}`,
    `Hobbies & Interests: ${params.answers.hobbiesInterests.join(', ')}`,
    `Interested Fields: ${params.answers.interestedFields.join(', ')}`,
    `Preferred Work Styles: ${params.answers.workStylePreferences.join(', ')}`,
    `Future Career Goals: ${params.answers.futureGoals.join(', ')}`,
  ];
  for (const row of profileRows) {
    addWrappedText(row, 10, [51, 65, 85], 'normal', 1.35);
    y += 2;
  }

  y += 8;
  if (params.summaryNote) {
    addWrappedText('Counselor Summary', 12, [79, 70, 229], 'bold');
    y += 2;
    addWrappedText(params.summaryNote, 10.5, [30, 41, 59], 'normal', 1.45);
    y += 10;
  }

  // Top 5 Career Recommendations
  addWrappedText('2. Top 5 AI-Recommended Careers', 14, [30, 58, 138], 'bold');
  y += 6;

  params.recommendations.forEach((career, idx) => {
    ensureSpace(130);
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    const scoreText = career.matchScore ? ` (${career.matchScore}% Fit)` : '';
    addWrappedText(`${idx + 1}. ${career.name}${scoreText}`, 12.5, [15, 23, 42], 'bold');
    addWrappedText(
      `${career.category}  |  Difficulty: ${career.difficultyLevel}  |  Growth: ${career.careerGrowthPotential}`,
      9.5,
      [79, 70, 229],
      'bold'
    );
    y += 4;
    addWrappedText(career.description, 10, [51, 65, 85]);
    y += 4;

    if (career.whyItMatches) {
      addWrappedText(`Why It Matches You: ${career.whyItMatches}`, 10, [30, 41, 59]);
      y += 4;
    }

    addWrappedText(`Required Skills: ${career.requiredSkills.join(', ')}`, 9.5, [51, 65, 85]);
    addWrappedText(`Education Path: ${career.educationalQualifications}`, 9.5, [51, 65, 85]);

    const salarySummary = career.salaryRanges
      .map((s) => `${s.country} (${s.level}): ${s.range}`)
      .join('  |  ');
    addWrappedText(`Expected Salary Ranges: ${salarySummary}`, 9.5, [51, 65, 85]);
    addWrappedText(`Future Opportunities: ${career.futureOpportunities}`, 9.5, [51, 65, 85]);
    y += 8;

    const matchedRoadmap = params.roadmaps?.[career.name];
    if (matchedRoadmap) {
      ensureSpace(80);
      addWrappedText(`Learning Roadmap — ${matchedRoadmap.careerName} (${matchedRoadmap.estimatedTimeline})`, 11, [37, 99, 235], 'bold');
      y += 2;
      for (const stage of matchedRoadmap.stages) {
        ensureSpace(45);
        addWrappedText(`Stage ${stage.stageNumber}: ${stage.title}`, 10, [15, 23, 42], 'bold');
        for (const item of stage.items) {
          addWrappedText(`  - ${item.title}: ${item.detail}`, 9, [71, 85, 105], 'normal', 1.35);
        }
        y += 3;
      }
      y += 6;
    }
  });

  const safeSlug = (params.studentName || 'student')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  doc.save(`careercompass-report-${safeSlug}.pdf`);
}
