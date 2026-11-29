/**
 * Realistic sample metadata and 24 multilingual retrieval test queries for Deo.
 * Note: These records contain synthetic metadata only for automated testing.
 */

export const SAMPLE_DOCUMENTS = [
  {
    id: 'doc-knee-rx',
    filename: 'sharma-ortho-nov.pdf',
    fileType: 'application/pdf',
    fileSize: 184320,
    uploadDate: '2026-11-10T09:30:00.000Z',
    description: 'Dr. Sharma knee prescription for grandfather — goda ri parchi',
    category: 'Medical',
    tags: ['parchi', 'doctor', 'goda', 'knee', 'prescription', 'dawai'],
    folderId: 'medical',
    folderName: 'Medical',
  },
  {
    id: 'doc-eye-rx',
    filename: 'verma-eye-clinic.jpg',
    fileType: 'image/jpeg',
    fileSize: 412000,
    uploadDate: '2026-11-12T11:15:00.000Z',
    description: 'Dr. Verma eye checkup prescription — aankh ri parchi',
    category: 'Medical',
    tags: ['parchi', 'doctor', 'eye', 'aankh', 'prescription'],
    folderId: 'medical',
    folderName: 'Medical',
  },
  {
    id: 'doc-aadhaar',
    filename: 'aadhaar_card_scan.pdf',
    fileType: 'application/pdf',
    fileSize: 295000,
    uploadDate: '2026-10-05T14:20:00.000Z',
    description: 'My Aadhaar identity card',
    category: 'Identity',
    tags: ['aadhaar', 'aadhar', 'id', 'card', 'identity'],
    folderId: 'identity',
    folderName: 'Identity',
  },
  {
    id: 'doc-pan',
    filename: 'pan_card.png',
    fileType: 'image/png',
    fileSize: 145000,
    uploadDate: '2026-10-06T08:00:00.000Z',
    description: 'PAN tax identity card',
    category: 'Identity',
    tags: ['pan', 'tax', 'card', 'identity'],
    folderId: 'identity',
    folderName: 'Identity',
  },
  {
    id: 'doc-notes',
    filename: 'dbms-unit-3.pdf',
    fileType: 'application/pdf',
    fileSize: 980120,
    uploadDate: '2026-11-01T16:40:00.000Z',
    description: 'College DBMS lecture notes for semester exam',
    category: 'Education',
    tags: ['college', 'notes', 'study', 'exam'],
    folderId: 'education',
    folderName: 'Education',
  },
  {
    id: 'doc-blood-report',
    filename: 'blood_sugar_lab_report.pdf',
    fileType: 'application/pdf',
    fileSize: 332000,
    uploadDate: '2026-11-14T07:45:00.000Z',
    description: 'Fasting blood sugar lab test report',
    category: 'Medical',
    tags: ['report', 'blood', 'sugar', 'lab', 'test'],
    folderId: 'medical',
    folderName: 'Medical',
  },
  {
    id: 'doc-electricity-bill',
    filename: 'jvvnl_november_bill.pdf',
    fileType: 'application/pdf',
    fileSize: 120500,
    uploadDate: '2026-11-18T12:10:00.000Z',
    description: 'Home electricity bijli bill November',
    category: 'Finance & Bills',
    tags: ['bill', 'electricity', 'bijli', 'receipt'],
    folderId: 'bills',
    folderName: 'Finance & Bills',
  },
];

export const LANGUAGE_QUERY_TEST_CASES = [
  // English
  { id: 'en-1', lang: 'English', query: 'Give me my Aadhaar card.', expectedStatus: 'confident', expectedId: 'doc-aadhaar' },
  { id: 'en-2', lang: 'English', query: 'Show my college notes.', expectedStatus: 'confident', expectedId: 'doc-notes' },
  { id: 'en-3', lang: 'English', query: 'Find my knee prescription', expectedStatus: 'confident', expectedId: 'doc-knee-rx' },
  { id: 'en-4', lang: 'English', query: 'Open blood sugar lab report', expectedStatus: 'confident', expectedId: 'doc-blood-report' },
  { id: 'en-5', lang: 'English', query: 'Electricity bill November', expectedStatus: 'confident', expectedId: 'doc-electricity-bill' },
  { id: 'en-6', lang: 'English', query: 'Show my PAN card', expectedStatus: 'confident', expectedId: 'doc-pan' },

  // Hinglish
  { id: 'hi-lat-1', lang: 'Hinglish', query: 'Mera aadhar card nikaal do', expectedStatus: 'confident', expectedId: 'doc-aadhaar' },
  { id: 'hi-lat-2', lang: 'Hinglish', query: 'Bijli ka bill dikhao', expectedStatus: 'confident', expectedId: 'doc-electricity-bill' },
  { id: 'hi-lat-3', lang: 'Hinglish', query: 'Ghutne ki dawai ki parchi lao', expectedStatus: 'confident', expectedId: 'doc-knee-rx' },
  { id: 'hi-lat-4', lang: 'Hinglish', query: 'Aankh ke doctor ki parchi', expectedStatus: 'confident', expectedId: 'doc-eye-rx' },
  { id: 'hi-lat-5', lang: 'Hinglish', query: 'College ke notes batao', expectedStatus: 'confident', expectedId: 'doc-notes' },

  // Hindi Devanagari
  { id: 'hi-dev-1', lang: 'Hindi', query: 'मेरा आधार कार्ड निकाल दो', expectedStatus: 'confident', expectedId: 'doc-aadhaar' },
  { id: 'hi-dev-2', lang: 'Hindi', query: 'घुटने की पर्ची दिखाओ', expectedStatus: 'confident', expectedId: 'doc-knee-rx' },
  { id: 'hi-dev-3', lang: 'Hindi', query: 'आँख के डॉक्टर की पर्ची', expectedStatus: 'confident', expectedId: 'doc-eye-rx' },
  { id: 'hi-dev-4', lang: 'Hindi', query: 'बिजली का बिल दो', expectedStatus: 'confident', expectedId: 'doc-electricity-bill' },
  { id: 'hi-dev-5', lang: 'Hindi', query: 'कॉलेज के नोट्स निकालो', expectedStatus: 'confident', expectedId: 'doc-notes' },

  // Marwadi-style romanized expressions
  { id: 'mwr-1', lang: 'Marwadi-style', query: 'Maare goda ri parchi nikaal do sahab.', expectedStatus: 'confident', expectedId: 'doc-knee-rx' },
  { id: 'mwr-2', lang: 'Marwadi-style', query: 'Mhara aankh ri parchi de do sa.', expectedStatus: 'confident', expectedId: 'doc-eye-rx' },
  { id: 'mwr-3', lang: 'Marwadi-style', query: 'Mhara aadhar card de do sa', expectedStatus: 'confident', expectedId: 'doc-aadhaar' },
  { id: 'mwr-4', lang: 'Marwadi-style', query: 'Maari bijli ro bill de do', expectedStatus: 'confident', expectedId: 'doc-electricity-bill' },

  // Ambiguous queries (must NEVER auto-select one winner)
  { id: 'amb-1', lang: 'Marwadi-style', query: 'Mhara doctor ri parchi de do sa.', expectedStatus: 'ambiguous' },
  { id: 'amb-2', lang: 'Marwadi-style', query: 'Maara doctor ri parchi nikaal do sahab.', expectedStatus: 'ambiguous' },
  { id: 'amb-3', lang: 'Hinglish', query: 'Mera prescription nikaal do.', expectedStatus: 'ambiguous' },

  // No-result safety
  { id: 'none-1', lang: 'English', query: 'Show my flight boarding pass', expectedStatus: 'no_results' },
];
