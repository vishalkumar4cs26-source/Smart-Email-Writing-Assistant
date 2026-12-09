import { EmailDraft, StudentProfile } from '../types/email';

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: 'Alex Rivera',
  roleLabel: 'Student Account',
  department: 'B.S. Computer Science · Campus Tech Club',
  signatureName: 'Alex Rivera',
  defaultLength: 'Medium',
};

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

export const INITIAL_SAMPLE_DRAFTS: EmailDraft[] = [
  {
    id: 'draft-sample-1',
    owner_id: 'demo-student',
    recipient_role: 'Professor',
    purpose: 'Request an extension for assignment submission',
    tone: 'Polite',
    key_points: 'Need two extra days to finalize data analysis and proofread the report',
    length: 'Medium',
    subject: 'Request for Extension of Assignment Submission',
    body: `Dear Professor,

I hope you are doing well.

I am writing to kindly request an extension for the upcoming assignment submission deadline. I want to make sure I stay aligned with all course expectations and submit my best work.

To provide a bit more context, I need two extra days to finalize my data analysis and carefully proofread the final report.

Thank you for your understanding and consideration.

Best regards,
Alex Rivera`,
    created_at: hoursAgo(3),
    updated_at: hoursAgo(2),
  },
  {
    id: 'draft-sample-2',
    owner_id: 'demo-student',
    recipient_role: 'External Organization',
    purpose: 'Invite a guest speaker for the annual campus robotics workshop',
    tone: 'Persuasive',
    key_points:
      'Saturday, November 14 from 2:00 PM to 4:00 PM\nExpected attendance of 120 undergraduate students\nHappy to cover travel expenses and share workshop details',
    length: 'Large',
    subject: 'Invitation to Join Our Upcoming Campus Event',
    body: `Dear [Recipient Name / Partnerships Team],

I hope you are having a rewarding and productive week. My name is Alex Rivera (B.S. Computer Science · Campus Tech Club).

I am excited to reach out and invite a guest speaker from your team for our annual campus robotics workshop. Our student organization deeply values building thoughtful, mutually beneficial partnerships. To give you a complete picture up front, I have organized the key context and practical details below so you can review everything at a glance.

Here are the key highlights we would love to share:
- Saturday, November 14 from 2:00 PM to 4:00 PM.
- Expected attendance of 120 undergraduate students.
- Happy to cover travel expenses and share workshop details.

Each of these details can be refined to better fit your schedule or requirements.

Our campus group has a strong track record of hosting well-attended, engaging student programs, and we would love to ensure this collaboration delivers genuine visibility and value for your organization. I would be happy to send over our event brief or arrange a 15-minute call at your convenience.

Thank you for considering this opportunity. I would welcome the chance to discuss the next steps at your convenience.

Best regards,
Alex Rivera
B.S. Computer Science · Campus Tech Club`,
    created_at: daysAgo(2),
    updated_at: daysAgo(1),
  },
  {
    id: 'draft-sample-3',
    owner_id: 'demo-student',
    recipient_role: 'Head of Department',
    purpose: 'Request permission to reserve the main auditorium for our coding hackathon',
    tone: 'Formal',
    key_points:
      'Event date: October 24, 9:00 AM – 6:00 PM\nFaculty advisor Dr. Patel has approved the safety plan',
    length: 'Medium',
    subject: 'Permission Request: Reserve Main Auditorium for Coding Hackathon',
    body: `Dear Head of Department,

I trust this message finds you well.

I am writing to formally request permission to reserve the main auditorium for our coding hackathon. I wanted to bring this to your office early to ensure full alignment with department guidelines.

Please find the key details summarized below for your review:
- Event date: October 24, 9:00 AM – 6:00 PM.
- Faculty advisor Dr. Patel has approved the safety plan.

Thank you very much for your time and kind consideration.

Sincerely,
Alex Rivera`,
    created_at: daysAgo(4),
    updated_at: daysAgo(3),
  },
  {
    id: 'draft-sample-4',
    owner_id: 'demo-student',
    recipient_role: 'Club Coordinator',
    purpose: 'Confirm volunteer schedule and check-in desks for freshman orientation',
    tone: 'Friendly',
    key_points: 'Meet at the Student Union lobby at 8:30 AM\nBring club banners and sign-up QR posters',
    length: 'Moderate',
    subject: 'Confirm Volunteer Schedule for Freshman Orientation',
    body: `Hi [Coordinator Name],

I hope you are having a great week! I wanted to reach out and confirm our volunteer schedule and check-in desks for freshman orientation.

Specifically, meet at the Student Union lobby at 8:30 AM. Bring club banners and sign-up QR posters.

Thanks so much for your time and help—looking forward to hearing from you!

Warm regards,
Alex Rivera`,
    created_at: daysAgo(6),
    updated_at: daysAgo(5),
  },
];

export interface WritingTipItem {
  id: string;
  iconName:
    | 'Tag'
    | 'UserCheck'
    | 'Minimize2'
    | 'ShieldCheck'
    | 'CheckCheck'
    | 'SendHorizontal'
    | 'GraduationCap'
    | 'AlertTriangle';
  title: string;
  explanation: string;
  exampleGood: string;
  exampleAvoid: string;
}

export const WRITING_TIPS: WritingTipItem[] = [
  {
    id: 'subject-line',
    iconName: 'Tag',
    title: 'Writing a Clear Subject Line',
    explanation:
      'Busy professors and administrators scan dozens of emails daily. Put your course code, topic, or specific request right in the subject line so they know why you are writing before opening it.',
    exampleGood: 'CS 204 – Question About Lab 3 Submission Deadline',
    exampleAvoid: 'Quick question / Urgent!! / Hello',
  },
  {
    id: 'right-greeting',
    iconName: 'UserCheck',
    title: 'Choosing the Right Greeting',
    explanation:
      'Match your salutation to your relationship with the recipient. Always use academic titles like "Professor" or "Dr." for faculty unless they have explicitly invited you to use their first name.',
    exampleGood: 'Dear Professor Ramirez, / Dear Dr. Chen,',
    exampleAvoid: 'Hey prof, / Yo, / To whom it may concern (when you know their name)',
  },
  {
    id: 'short-clear',
    iconName: 'Minimize2',
    title: 'Keeping Emails Short and Clear',
    explanation:
      'State your main request within the first two sentences. Break longer context into short 2–3 line paragraphs or simple bullet points so the reader can reply quickly without hunting for your point.',
    exampleGood: 'State your request up front, list 2–3 key dates, and end with a clear question.',
    exampleAvoid: 'Writing a single 20-line wall of text without paragraph breaks.',
  },
  {
    id: 'professional-tone',
    iconName: 'ShieldCheck',
    title: 'Maintaining a Professional Tone',
    explanation:
      'Stay polite and constructive even when you are stressed about a deadline or grade. Frame requests around accountability and appreciation rather than demands or frustration.',
    exampleGood: 'Would it be possible to review my exam during your Thursday office hours?',
    exampleAvoid: 'I need you to regrade my exam ASAP because this grade is unfair.',
  },
  {
    id: 'proper-grammar',
    iconName: 'CheckCheck',
    title: 'Using Proper Grammar',
    explanation:
      'Complete sentences, proper capitalization, and careful spelling show respect for the reader’s time. Avoid texting abbreviations like "u", "pls", or "thx" in academic and club outreach emails.',
    exampleGood: 'Thank you for clarifying the rubric requirements for the final project.',
    exampleAvoid: 'thx 4 the info, can u check if i did it rite?',
  },
  {
    id: 'good-closing',
    iconName: 'SendHorizontal',
    title: 'Writing a Good Closing',
    explanation:
      'End with a brief thank-you and a professional sign-off followed by your full name, student ID (if emailing faculty/admin), or club title so the recipient knows who you are.',
    exampleGood: 'Best regards, Alex Rivera · B.S. Computer Science (CS 204, Section B)',
    exampleAvoid: 'Sent from my phone (with no name or context)',
  },
  {
    id: 'professor-etiquette',
    iconName: 'GraduationCap',
    title: 'Email Etiquette for Professors',
    explanation:
      'Check the course syllabus before asking logistical questions, mention your class name and section, and allow at least 24–48 business hours for a response before sending a polite follow-up.',
    exampleGood: 'I checked the syllabus for BIO 101 (Section 2) and wanted to confirm the lab format.',
    exampleAvoid: 'Did I miss anything important in class yesterday?',
  },
  {
    id: 'common-mistakes',
    iconName: 'AlertTriangle',
    title: 'Common Email Mistakes to Avoid',
    explanation:
      'Always double-check recipient spelling, remove placeholder brackets like [Last Name], attach promised files before copying/sending, and re-read your draft once out loud.',
    exampleGood: 'Verify the recipient’s name, remove brackets, and confirm dates before sending.',
    exampleAvoid: 'Leaving "Dear Professor [Last Name]" or forgetting the attachment you mentioned.',
  },
];

export interface EmailStructurePart {
  step: string;
  key: 'subject' | 'greeting' | 'introduction' | 'main_message' | 'closing' | 'signature';
  title: string;
  description: string;
  sampleText: string;
}

export const EMAIL_STRUCTURE_PARTS: EmailStructurePart[] = [
  {
    step: '01',
    key: 'subject',
    title: 'Subject',
    description:
      'A concise 5–8 word summary naming the course, event, or specific request so the reader immediately understands the topic.',
    sampleText: 'Subject: CS 302 – Request to Schedule Project Advising Meeting',
  },
  {
    step: '02',
    key: 'greeting',
    title: 'Greeting',
    description:
      'A respectful opening using the recipient’s proper title and last name (or team name for organizations).',
    sampleText: 'Dear Professor Sharma,',
  },
  {
    step: '03',
    key: 'introduction',
    title: 'Introduction',
    description:
      'A brief polite opening sentence and, if needed, who you are (your class section or student organization role).',
    sampleText:
      'I hope you are doing well. My name is Alex Rivera, and I am a student in your CS 302 Tuesday/Thursday section.',
  },
  {
    step: '04',
    key: 'main_message',
    title: 'Main Message',
    description:
      'Your core request or update in 1–2 crisp paragraphs with concrete dates, details, or options that make replying easy.',
    sampleText:
      'I am writing to request a 15-minute meeting to review my capstone project architecture before next week’s milestone check-in. I am available during your Wednesday office hours at 2:00 PM or Thursday afternoon after 3:30 PM.',
  },
  {
    step: '05',
    key: 'closing',
    title: 'Closing',
    description:
      'A courteous expression of appreciation that wraps up the email without rushing the recipient.',
    sampleText:
      'Thank you for your time and guidance. I look forward to hearing what works best for you.',
  },
  {
    step: '06',
    key: 'signature',
    title: 'Signature',
    description:
      'A standard sign-off followed by your full name and helpful academic or campus club context.',
    sampleText: 'Best regards,\nAlex Rivera\nB.S. Computer Science · Student ID #204918',
  },
];
