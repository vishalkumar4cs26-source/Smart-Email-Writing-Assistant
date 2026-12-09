import {
  EmailLength,
  GeneratedEmailResult,
  RecipientRole,
  WritingTone,
} from '../types/email';

/**
 * MOCK EMAIL GENERATOR (Fresh Multi-Variation & Size-Calibrated)
 * -------------------------------------------------------------------------
 * Generates distinct, natural email drafts tailored to:
 * - Recipient role
 * - Email purpose
 * - Writing tone
 * - Key points
 * - Selected size: Moderate (concise), Medium (balanced), Large (comprehensive)
 *
 * Every regeneration call uses a fresh variation index + previous-body guard so
 * clicking Regenerate always produces a genuinely new draft.
 */

export interface MockGenerationParams {
  recipient_role: RecipientRole;
  purpose: string;
  tone: WritingTone;
  key_points?: string;
  length?: EmailLength;
  signatureName?: string;
  department?: string;
  variation?: number;
  previousBody?: string;
}

const GREETINGS_BY_ROLE: Record<RecipientRole, Record<WritingTone, string[]>> = {
  Professor: {
    Formal: ['Dear Professor [Last Name],', 'Respected Professor [Last Name],'],
    Polite: ['Dear Professor,', 'Dear Professor [Last Name],'],
    Friendly: ['Hello Professor [Last Name],', 'Hi Professor [Last Name],'],
    Professional: ['Dear Professor [Last Name],', 'Hello Professor [Last Name],'],
    Persuasive: ['Dear Professor [Last Name],', 'Hello Professor [Last Name],'],
  },
  'Faculty Member': {
    Formal: ['Dear Dr. / Prof. [Last Name],', 'Respected Prof. [Last Name],'],
    Polite: ['Dear Prof. [Last Name],', 'Dear Faculty Member,'],
    Friendly: ['Hello Prof. [Last Name],', 'Hi Dr. [Last Name],'],
    Professional: ['Dear Dr. / Prof. [Last Name],', 'Hello Prof. [Last Name],'],
    Persuasive: ['Dear Prof. [Last Name],', 'Hello Dr. / Prof. [Last Name],'],
  },
  'Head of Department': {
    Formal: ['Dear Head of Department,', 'Respected Head of Department,'],
    Polite: ['Respected Head of Department,', 'Dear Professor [Last Name],'],
    Friendly: ['Dear Prof. [Last Name],', 'Hello Prof. [Last Name],'],
    Professional: ['Dear Head of Department,', 'Dear Dr. [Last Name],'],
    Persuasive: ['Dear Head of Department,', 'Respected Dr. [Last Name],'],
  },
  'College Administrator': {
    Formal: ['Dear Sir/Madam,', 'Dear Administrative Office,'],
    Polite: ['Dear Administrative Office,', 'Dear [Administrator Name],'],
    Friendly: ['Hello [Administrator Name],', 'Hello Student Affairs Team,'],
    Professional: ['Dear [Office / Administrator Name],', 'Hello Administrative Team,'],
    Persuasive: ['Dear Administrative Office,', 'Dear [Administrator Name],'],
  },
  'Club Coordinator': {
    Formal: ['Dear Club Coordinator,', 'Dear [Coordinator Name],'],
    Polite: ['Dear [Coordinator Name],', 'Hello [Coordinator Name],'],
    Friendly: ['Hi [Coordinator Name],', 'Hey [Coordinator Name],'],
    Professional: ['Hello [Coordinator Name],', 'Dear [Coordinator Name],'],
    Persuasive: ['Hello [Coordinator Name],', 'Hi [Coordinator Name],'],
  },
  Student: {
    Formal: ['Dear [Student Name],', 'Hello [Student Name],'],
    Polite: ['Hello [Student Name],', 'Dear [Student Name],'],
    Friendly: ['Hi [Student Name],', 'Hey [Student Name],'],
    Professional: ['Hello [Student Name],', 'Dear [Student Name],'],
    Persuasive: ['Hi [Student Name],', 'Hello [Student Name],'],
  },
  'External Organization': {
    Formal: ['Dear [Recipient Name / Team],', 'Dear [Organization Name] Team,'],
    Polite: ['Dear [Organization Name] Team,', 'Dear [Recipient Name],'],
    Friendly: ['Hello [Recipient Name],', 'Hi [Organization Name] Team,'],
    Professional: ['Dear [Recipient Name / Team],', 'Hello [Organization Name] Team,'],
    Persuasive: [
      'Dear [Recipient Name / Partnerships Team],',
      'Hello [Organization Name] Team,',
    ],
  },
  Other: {
    Formal: ['Dear [Recipient Name],', 'Dear Sir/Madam,'],
    Polite: ['Dear [Recipient Name],', 'Hello [Recipient Name],'],
    Friendly: ['Hi [Recipient Name],', 'Hello [Recipient Name],'],
    Professional: ['Dear [Recipient Name],', 'Hello [Recipient Name],'],
    Persuasive: ['Hello [Recipient Name],', 'Dear [Recipient Name],'],
  },
};

const OPENINGS_BY_TONE: Record<WritingTone, string[]> = {
  Formal: [
    'I trust this message finds you well.',
    'I hope this email reaches you in good health and spirits.',
    'I trust your semester is progressing smoothly.',
    'I hope you are having a productive week.',
    'I trust all is well with you and your department.',
    'Thank you for taking a moment to read this correspondence.',
  ],
  Polite: [
    'I hope you are doing well.',
    'I hope your week has been going smoothly so far.',
    'I hope this message finds you having a pleasant week.',
    'Thank you so much for taking a moment to look at my note.',
    'I hope your classes and schedule are going well this week.',
    'I hope you have had a calm and productive week.',
  ],
  Friendly: [
    'I hope you are having a great week!',
    'Hope everything is going really well on your end.',
    'Hope your week is off to a strong start!',
    'Good to connect with you—hope all is well!',
    'Hope things have been going smoothly for you lately.',
    'Hope you are having a wonderful week so far!',
  ],
  Professional: [
    'I hope this email finds you well.',
    'Thank you for your time and attention to this message.',
    'I hope your week is going productively.',
    'I appreciate you taking a moment to review this update.',
    'I hope everything is progressing smoothly on your end.',
    'Thank you in advance for your time and support.',
  ],
  Persuasive: [
    'I hope you are having a rewarding and productive week.',
    'I hope this note finds you well and excited for the semester ahead.',
    'Thank you for taking a brief moment to explore an exciting campus initiative.',
    'I hope all is going well with your team this week.',
    'I hope this email reaches you at a great time.',
    'I appreciate the opportunity to share a timely idea with you.',
  ],
};

const CLOSINGS_BY_TONE: Record<WritingTone, { signOffs: string[]; thanks: string[] }> = {
  Formal: {
    signOffs: ['Sincerely,', 'Respectfully,', 'With kind regards,'],
    thanks: [
      'Thank you very much for your time and kind consideration.',
      'I greatly appreciate your attention to this matter and look forward to your reply.',
      'Thank you in advance for your thoughtful review and guidance.',
      'I sincerely appreciate your time and remain available should you require further information.',
      'Thank you for considering this request; I look forward to hearing from you.',
    ],
  },
  Polite: {
    signOffs: ['Best regards,', 'Warm regards,', 'With appreciation,'],
    thanks: [
      'Thank you for your understanding and consideration.',
      'I truly appreciate your time and support, and I look forward to hearing from you.',
      'Thank you so much for your help and flexibility.',
      'I am very grateful for your time and look forward to your response whenever convenient.',
      'Thank you again for taking the time to review my message.',
    ],
  },
  Friendly: {
    signOffs: ['Warm regards,', 'Best,', 'Thanks again,'],
    thanks: [
      'Thanks so much for your time and help—looking forward to hearing from you!',
      'Really appreciate your help with this. Let me know what works best on your end.',
      'Thanks a lot for taking a look, and feel free to reply whenever you have a minute.',
      'Appreciate you! Looking forward to connecting soon.',
      'Thanks again for your support, and have a great rest of your week!',
    ],
  },
  Professional: {
    signOffs: ['Kind regards,', 'Best regards,', 'Regards,'],
    thanks: [
      'Thank you for your time and consideration. Please let me know if any additional details would be helpful.',
      'I appreciate your assistance and look forward to your reply at your earliest convenience.',
      'Thank you for reviewing this request; please feel free to reach out with any questions.',
      'I appreciate your support and look forward to confirming the next steps.',
      'Thank you in advance for your guidance and prompt attention.',
    ],
  },
  Persuasive: {
    signOffs: ['Best regards,', 'Warm regards,', 'Kind regards,'],
    thanks: [
      'Thank you for considering this opportunity. I would welcome the chance to discuss the next steps at your convenience.',
      'I appreciate your time and support, and I am confident this will bring meaningful value to everyone involved.',
      'Thank you for taking a look—I would love to hear your thoughts and explore how we can make this a success together.',
      'I truly appreciate your consideration and look forward to partnering with you soon.',
      'Thank you in advance for your openness; please let me know a convenient time to connect.',
    ],
  },
};

function pick<T>(items: T[], index: number): T {
  const safeIndex = Math.abs(index) % items.length;
  return items[safeIndex];
}

function cleanSentence(text: string): string {
  const trimmed = text.trim().replace(/^[-•*]\s*/, '');
  if (!trimmed) return '';
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

function toTitleCase(input: string): string {
  const minorWords = new Set([
    'a',
    'an',
    'and',
    'as',
    'at',
    'by',
    'for',
    'in',
    'of',
    'on',
    'or',
    'the',
    'to',
    'with',
  ]);

  return input
    .trim()
    .replace(/[.!?]+$/, '')
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && minorWords.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

function buildSubject(purpose: string, tone: WritingTone, seed: number): string {
  const cleaned = purpose.trim().replace(/[.!?]+$/, '');
  const lower = cleaned.toLowerCase();

  if (lower.includes('extension')) {
    return pick(
      [
        'Request for Extension of Assignment Submission',
        'Assignment Submission Extension Request',
        'Polite Request for Brief Assignment Deadline Extension',
        'Follow-Up Regarding Upcoming Assignment Deadline',
        'Request for Additional Time on Assignment Submission',
      ],
      seed
    );
  }

  if (lower.includes('recommendation') || lower.includes('lor')) {
    return pick(
      [
        'Request for Letter of Recommendation',
        'Inquiry Regarding a Letter of Recommendation',
        'Academic Reference Request for Upcoming Application',
        'Request for Faculty Recommendation Support',
      ],
      seed
    );
  }

  if (lower.includes('sponsor') || lower.includes('sponsorship')) {
    return pick(
      [
        'Sponsorship Opportunity for Upcoming Campus Event',
        'Partnership & Sponsorship Inquiry for Student Club Event',
        'Collaboration Opportunity with Our Student Organization',
        'Campus Event Sponsorship Proposal',
      ],
      seed
    );
  }

  if (
    lower.includes('meeting') ||
    lower.includes('office hours') ||
    lower.includes('appointment')
  ) {
    const core = toTitleCase(
      cleaned.replace(/^(request\s+(to|for)\s+|schedule\s+a?\s*)/i, '') ||
        'Academic Discussion'
    );
    return pick(
      [
        `Request to Schedule a Meeting: ${core}`,
        `Meeting Request Regarding ${core}`,
        `Availability Check: Brief Discussion on ${core}`,
        `Appointment Request – ${core}`,
      ],
      seed
    );
  }

  if (
    lower.includes('permission') ||
    lower.includes('venue') ||
    lower.includes('room') ||
    lower.includes('hall')
  ) {
    const core = toTitleCase(
      cleaned.replace(/^(request\s+(for\s+)?|ask\s+for\s+)/i, '') || 'Event Venue'
    );
    return pick(
      [
        `Permission Request: ${core}`,
        `Request for Approval and Booking – ${core}`,
        `Event Logistics & Permission Inquiry: ${core}`,
        `Formal Approval Request: ${core}`,
      ],
      seed
    );
  }

  if (lower.includes('leave') || lower.includes('absent') || lower.includes('absence')) {
    return pick(
      [
        'Notification of Planned Absence from Class',
        'Request for Academic Leave Approval',
        'Advance Notice Regarding Class Absence',
        'Attendance Update & Coursework Plan',
      ],
      seed
    );
  }

  if (
    lower.includes('invite') ||
    lower.includes('invitation') ||
    lower.includes('guest speaker')
  ) {
    return pick(
      [
        'Invitation to Join Our Upcoming Campus Event',
        'Guest Speaker Invitation from Our Student Organization',
        'Speaking Opportunity at Our Upcoming University Workshop',
        'Invitation to Collaborate at Our Campus Program',
      ],
      seed
    );
  }

  const baseTitle = toTitleCase(cleaned);
  const clipped = baseTitle.length <= 58 ? baseTitle : `${baseTitle.slice(0, 54).trimEnd()}…`;
  const templates =
    tone === 'Formal'
      ? [
          clipped,
          `Regarding: ${clipped}`,
          `Formal Inquiry – ${clipped}`,
          `Request Regarding ${clipped}`,
        ]
      : [
          clipped,
          `Inquiry: ${clipped}`,
          `Follow-Up – ${clipped}`,
          `Quick Note Regarding ${clipped}`,
        ];

  return pick(templates, seed);
}

function normalizePurposeClause(purpose: string): string {
  let clause = purpose.trim().replace(/[.!?]+$/, '');
  if (!clause) return '';
  if (!/^I\b/.test(clause) && !/^[A-Z]{2,}/.test(clause)) {
    clause = clause.charAt(0).toLowerCase() + clause.slice(1);
  }
  return clause;
}

function buildPurposeParagraph(
  purpose: string,
  tone: WritingTone,
  recipientRole: RecipientRole,
  length: EmailLength,
  seed: number
): string {
  const clause = normalizePurposeClause(purpose);
  const startsWithVerb =
    /^(request|ask|inquire|invite|confirm|follow|share|submit|schedule|propose|discuss|seek|notify|inform|thank|apologize|clarify|apply|collaborate|coordinate|book|reserve|update|review|resolve)\b/i.test(
      clause
    );

  const verbLeadByTone: Record<WritingTone, string[]> = {
    Formal: [
      `I am writing to formally ${clause}.`,
      `The purpose of this message is to respectfully ${clause}.`,
      `I am contacting you today to formally ${clause}.`,
      `I wish to write and ${clause}.`,
      `I am reaching out through this note to formally ${clause}.`,
    ],
    Polite: [
      `I am writing to kindly ${clause}.`,
      `I am reaching out to respectfully ${clause}.`,
      `I hope you do not mind my writing to ${clause}.`,
      `I wanted to politely reach out and ${clause}.`,
      `I am sending a brief note to kindly ${clause}.`,
    ],
    Friendly: [
      `I wanted to reach out and ${clause}.`,
      `I am writing to quickly ${clause}.`,
      `Just dropping you a quick note to ${clause}.`,
      `I hoped to connect today and ${clause}.`,
      `Wanted to touch base with you and ${clause}.`,
    ],
    Professional: [
      `I am writing to ${clause}.`,
      `I am reaching out today to ${clause}.`,
      `I wanted to follow up and ${clause}.`,
      `I am sending this email to ${clause}.`,
      `I am connecting with you today to ${clause}.`,
    ],
    Persuasive: [
      `I am excited to reach out and ${clause}.`,
      `I am writing to share a great opportunity and ${clause}.`,
      `I would love to connect with you today to ${clause}.`,
      `I am reaching out with enthusiasm to ${clause}.`,
      `I am writing with a proposal to ${clause}.`,
    ],
  };

  const nounLeadByTone: Record<WritingTone, string[]> = {
    Formal: [
      `I am writing to formally address ${clause}.`,
      `I am contacting you regarding ${clause}.`,
      `The purpose of this correspondence is ${clause}.`,
      `I am writing with reference to ${clause}.`,
      `I wish to reach out formally concerning ${clause}.`,
    ],
    Polite: [
      `I am writing to kindly reach out regarding ${clause}.`,
      `I hope you do not mind me contacting you about ${clause}.`,
      `I wanted to politely follow up regarding ${clause}.`,
      `I am sending a brief note regarding ${clause}.`,
      `I am reaching out respectfully about ${clause}.`,
    ],
    Friendly: [
      `I wanted to get in touch regarding ${clause}.`,
      `I am writing with a quick note about ${clause}.`,
      `Just reaching out to chat briefly about ${clause}.`,
      `Wanted to check in with you regarding ${clause}.`,
      `I am dropping a quick message about ${clause}.`,
    ],
    Professional: [
      `I am writing regarding ${clause}.`,
      `I am reaching out to connect regarding ${clause}.`,
      `I wanted to share a brief update regarding ${clause}.`,
      `I am contacting you today about ${clause}.`,
      `I am writing to coordinate regarding ${clause}.`,
    ],
    Persuasive: [
      `I am writing to connect with you regarding ${clause}, as I believe it aligns strongly with our shared goals.`,
      `I would like to share a thoughtful proposal regarding ${clause}.`,
      `I am excited to reach out about ${clause} and explore how we can move forward together.`,
      `I am contacting you with an opportunity around ${clause}.`,
      `I wanted to introduce an initiative focused on ${clause}.`,
    ],
  };

  const primarySentence = pick(
    startsWithVerb ? verbLeadByTone[tone] : nounLeadByTone[tone],
    seed
  );

  // Moderate stays crisp and compact
  if (length === 'Moderate') {
    return primarySentence;
  }

  // Medium adds a single natural context sentence
  const mediumContextByRole: Record<RecipientRole, string[]> = {
    Professor: [
      'I want to make sure I stay aligned with all course expectations and submit my best work.',
      'Keeping communication clear and proactive for your class is very important to me.',
      'I value your guidance in this course and wanted to share this with you as early as possible.',
    ],
    'Faculty Member': [
      'I wanted to share this ahead of time so we can coordinate smoothly.',
      'I appreciate your guidance and want to make sure all academic requirements are respected.',
      'Reaching out proactively helps ensure everything stays organized on both sides.',
    ],
    'Head of Department': [
      'I wanted to bring this to your office early to ensure full alignment with department guidelines.',
      'We aim to uphold the highest standards of organization and accountability for our department.',
      'Providing clear advance notice helps ensure every requirement is properly reviewed.',
    ],
    'College Administrator': [
      'I want to ensure all required campus procedures and timelines are followed smoothly.',
      'Sharing these details early will help avoid any last-minute scheduling or paperwork delays.',
      'I appreciate your office’s support in helping student initiatives run smoothly.',
    ],
    'Club Coordinator': [
      'Getting everyone aligned early will make planning much smoother for our members.',
      'I wanted to make sure our team has everything confirmed ahead of our next milestone.',
      'Clear coordination now will help us run a welcoming and organized event.',
    ],
    Student: [
      'I wanted to keep everything clear and organized so we are on the same page.',
      'Sharing this early should give us plenty of time to coordinate comfortably.',
      'I wanted to check in so we can move forward smoothly without any rush.',
    ],
    'External Organization': [
      'Our student organization deeply values building thoughtful, mutually beneficial partnerships.',
      'We are eager to make this collaboration smooth, well-organized, and rewarding for your team.',
      'We have strong student enthusiasm on campus and would love to coordinate details with you.',
    ],
    Other: [
      'I wanted to share clear context up front so it is easy for you to review.',
      'Reaching out early helps ensure we have plenty of time to coordinate smoothly.',
      'I appreciate your attention and want to make replying as straightforward as possible.',
    ],
  };

  const contextSentence = pick(mediumContextByRole[recipientRole], seed + 2);

  if (length === 'Medium') {
    return `${primarySentence} ${contextSentence}`;
  }

  // Large adds an even richer academic/organizational framing sentence
  const largeExpansion = pick(
    [
      'Because this matter is important to my current commitments, I wanted to lay out the full background clearly so you have everything needed to evaluate the request.',
      'To give you a complete picture up front, I have organized the key context and practical details below so you can review everything at a glance.',
      'I have carefully reviewed our schedule and responsibilities beforehand so that this proposal is realistic, well-prepared, and respectful of your time.',
      'My goal is to make this process as transparent and straightforward as possible by sharing all relevant details right away.',
    ],
    seed + 3
  );

  return `${primarySentence} ${contextSentence} ${largeExpansion}`;
}

function buildKeyPointsSection(
  keyPointsRaw: string,
  tone: WritingTone,
  length: EmailLength,
  seed: number
): string | null {
  const lines = keyPointsRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    if (length === 'Large') {
      return pick(
        [
          'To ensure everything proceeds smoothly, I am happy to provide any supporting documents, schedule details, or additional background information that would assist your review.',
          'For clarity, I am prepared to adjust timing, format, or logistical details based on your preferences and institutional guidelines.',
          'I have already begun organizing the necessary preparation steps on my end so that we can move forward efficiently once you share your feedback.',
        ],
        seed + 1
      );
    }
    return null;
  }

  // Moderate: keep key points tight inline (no bulky multi-line header)
  if (length === 'Moderate') {
    const combined = lines.map(cleanSentence).join(' ');
    const lead = pick(
      [
        'Specifically, ',
        'For quick context, ',
        'To share the key details, ',
        'In short, ',
      ],
      seed
    );
    return `${lead}${combined.charAt(0).toLowerCase()}${combined.slice(1)}`;
  }

  const introByTone: Record<WritingTone, string[]> = {
    Formal: [
      'Please find the key details summarized below for your review:',
      'For your convenience, the relevant particulars are outlined below:',
      'Below are the primary points for your consideration:',
    ],
    Polite: [
      'Here are a few helpful details for your reference:',
      'To share a bit more context, here are the key points:',
      'For your convenience, I have noted the main details below:',
    ],
    Friendly: [
      'Here are the main details to keep in mind:',
      'Quick overview of the key points:',
      'Here is what we have lined up so far:',
    ],
    Professional: [
      'Below are the key details for your reference:',
      'Here is a brief summary of the relevant points:',
      'For clarity, the primary details are listed below:',
    ],
    Persuasive: [
      'Here are the key highlights we would love to share:',
      'Below is a snapshot of what makes this initiative impactful:',
      'Here are the main details and expected outcomes:',
    ],
  };

  // Medium with a single short line keeps natural prose; multiple lines use clean bullets
  if (length === 'Medium' && lines.length === 1) {
    const single = cleanSentence(lines[0]);
    const connector = pick(
      [
        'To provide a bit more context, ',
        'For your reference, ',
        'Specifically, ',
        'As a quick detail, ',
      ],
      seed + 1
    );
    return `${connector}${single.charAt(0).toLowerCase()}${single.slice(1)}`;
  }

  const intro = pick(introByTone[tone], seed + 2);
  const formattedPoints = lines.map((line) => `- ${cleanSentence(line)}`).join('\n');

  if (length === 'Large') {
    const followUpLine = pick(
      [
        'Please let me know if any of these points need adjustment or further clarification.',
        'Each of these details can be refined to better fit your schedule or requirements.',
        'I would be glad to expand on any of these items if helpful.',
      ],
      seed + 4
    );
    return `${intro}\n${formattedPoints}\n\n${followUpLine}`;
  }

  return `${intro}\n${formattedPoints}`;
}

function buildLargeRoleFollowUp(
  recipientRole: RecipientRole,
  tone: WritingTone,
  seed: number
): string {
  switch (recipientRole) {
    case 'Professor':
    case 'Faculty Member':
    case 'Head of Department':
      return pick(
        [
          'I remain fully committed to keeping up with all coursework and departmental expectations. If it would be helpful to discuss this briefly in person, I would be glad to stop by during your upcoming office hours or meet at another time that fits your schedule.',
          'Please let me know whether any department forms, documentation, or specific guidelines should be submitted alongside this request. I am happy to follow whatever process works best for you and can provide an update promptly.',
          'I greatly value your time and mentorship, and I want to ensure this causes minimal inconvenience. Please let me know what next steps you recommend, and I will act on your feedback right away.',
        ],
        seed
      );
    case 'College Administrator':
      return pick(
        [
          'Please let me know if any additional approval forms, student ID documentation, or safety checklists are needed from our side to complete this smoothly. I am happy to visit your office during business hours or submit supporting records immediately.',
          'We are committed to following all campus policies and facility standards carefully. If another staff member should be copied or consulted as part of the approval workflow, I would be grateful if you could point me in the right direction.',
          'To help streamline the process for your team, I can also share a brief timeline and point-of-contact sheet as soon as you confirm the required steps.',
        ],
        seed
      );
    case 'External Organization':
      return pick(
        [
          'Our campus group has a strong track record of hosting well-attended, engaging student programs, and we would love to ensure this collaboration delivers genuine visibility and value for your organization. I would be happy to send over our event brief or arrange a 15-minute call at your convenience.',
          'We are flexible with formatting, timing, and participation options so your team can engage in whatever way feels most seamless. Please let me know a couple of dates or times next week when we could connect briefly to explore the details.',
          'If there is a colleague on your team who handles university outreach or community partnerships, I would sincerely appreciate an introduction or direction on the best next step.',
        ],
        seed
      );
    case 'Club Coordinator':
      return pick(
        [
          'Please share your thoughts on the proposed timeline and role assignments so we can coordinate smoothly with the rest of our club officers. If helpful, we can also review everything quickly during a 10-minute huddle before our next general meeting.',
          'Let me know if you see any gaps in logistics, publicity, or volunteer coverage so we can divide tasks early and keep the workload balanced across the team.',
          'Once you confirm these details, I can help draft the member announcement and update our shared planning checklist so everyone stays informed.',
        ],
        seed
      );
    default:
      return pick(
        [
          tone === 'Persuasive'
            ? 'I would welcome the opportunity to walk through these ideas in a brief conversation and hear your perspective. Please let me know a time that works well for you.'
            : 'Please feel free to reply with any questions, suggestions, or preferred times to follow up. I am happy to adjust details as needed so everything moves forward smoothly.',
          'To make coordinating as easy as possible, please let me know your preferred next step or if any extra context from my side would be useful.',
          'I appreciate your flexibility and am glad to follow up with additional materials or meet briefly whenever convenient for you.',
        ],
        seed
      );
  }
}

function buildOneDraft(params: MockGenerationParams, variationIndex: number): {
  subject: string;
  body: string;
} {
  const {
    recipient_role,
    purpose,
    tone,
    key_points = '',
    length = 'Medium',
    signatureName = 'Student',
    department = '',
  } = params;

  const trimmedPurpose = purpose.trim();
  const seedA = variationIndex;
  const seedB = variationIndex * 3 + 1;
  const seedC = variationIndex * 5 + 2;
  const seedD = variationIndex * 7 + 3;

  const greeting = pick(GREETINGS_BY_ROLE[recipient_role][tone], seedA);
  const opening = pick(OPENINGS_BY_TONE[tone], seedB);
  const purposeParagraph = buildPurposeParagraph(
    trimmedPurpose,
    tone,
    recipient_role,
    length,
    seedC
  );
  const keyPointsSection = buildKeyPointsSection(key_points, tone, length, seedD);
  const closingMeta = CLOSINGS_BY_TONE[tone];
  const thanksLine = pick(closingMeta.thanks, seedB + 2);
  const signOff = pick(closingMeta.signOffs, seedA + 1);
  const cleanSignature = signatureName.trim() || 'Student';
  const cleanDept = department.trim();

  const paragraphs: string[] = [greeting];

  if (length === 'Moderate') {
    // Concise 2–3 paragraph email (~60–95 words)
    paragraphs.push(`${opening} ${purposeParagraph}`);
    if (keyPointsSection) {
      paragraphs.push(keyPointsSection);
    }
    paragraphs.push(`${thanksLine}\n\n${signOff}\n${cleanSignature}`);
  } else if (length === 'Medium') {
    // Balanced 4 paragraph email (~120–175 words)
    paragraphs.push(opening);
    paragraphs.push(purposeParagraph);
    if (keyPointsSection) {
      paragraphs.push(keyPointsSection);
    }
    paragraphs.push(thanksLine);
    paragraphs.push(`${signOff}\n${cleanSignature}`);
  } else {
    // Large comprehensive 5–6 paragraph email (~210–300 words)
    const introWithIdentity = cleanDept
      ? `${opening} My name is ${cleanSignature} (${cleanDept}).`
      : opening;
    paragraphs.push(introWithIdentity);
    paragraphs.push(purposeParagraph);
    if (keyPointsSection) {
      paragraphs.push(keyPointsSection);
    }
    paragraphs.push(buildLargeRoleFollowUp(recipient_role, tone, seedD));
    paragraphs.push(thanksLine);
    paragraphs.push(
      cleanDept
        ? `${signOff}\n${cleanSignature}\n${cleanDept}`
        : `${signOff}\n${cleanSignature}`
    );
  }

  return {
    subject: buildSubject(trimmedPurpose, tone, seedA),
    body: paragraphs.join('\n\n'),
  };
}

export async function generateMockEmailDraft(
  params: MockGenerationParams
): Promise<GeneratedEmailResult> {
  const trimmedPurpose = params.purpose.trim();
  if (!trimmedPurpose) {
    throw new Error('Please enter the purpose of your email before generating a draft.');
  }

  // Brief realistic transition so loading feedback is clear and duplicate clicks are prevented
  await new Promise((resolve) => setTimeout(resolve, 600));

  let variationUsed = params.variation ?? 0;
  let candidate = buildOneDraft(params, variationUsed);

  // Guarantee a genuinely fresh draft compared to the previous body
  if (params.previousBody) {
    const prevNormalized = params.previousBody.trim();
    let attempts = 0;
    while (candidate.body.trim() === prevNormalized && attempts < 12) {
      variationUsed += 1;
      candidate = buildOneDraft(params, variationUsed);
      attempts += 1;
    }
  }

  return {
    subject: candidate.subject,
    body: candidate.body,
    generated_by: 'mock-generator',
    variationUsed,
  };
}
