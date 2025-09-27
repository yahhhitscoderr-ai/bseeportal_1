import { User, Post, StudentId, Attendance, Fund, Activity, Role } from './types';
import { PlaceHolderImages } from './placeholder-images';

const imageMap = PlaceHolderImages.reduce((acc, img) => {
    acc[img.id] = img.imageUrl;
    return acc;
}, {} as Record<string, string>);

export const studentIds: StudentId[] = [
    { studentId: 'ADMIN-001', pin: '001-ABC', isRegistered: true },
    { studentId: '2024-0001', pin: '1234', isRegistered: true },
    { studentId: '2024-0002', pin: '1234', isRegistered: true },
    { studentId: '2024-0003', pin: '1234', isRegistered: true },
    { studentId: '2024-0004', pin: '1234', isRegistered: true },
    { studentId: '2024-0005', pin: '1234', isRegistered: false },
    { studentId: '2024-0006', pin: '1234', isRegistered: false },
];

export const users: User[] = [
    {
      id: '1',
      name: 'Alex Johnson',
      email: 'mayor@campus.edu',
      role: 'mayor',
      avatarUrl: imageMap['avatar-mayor'],
      bio: 'Dedicated to leading our student body towards a brighter, more connected future. Feel free to reach out with any ideas or concerns.',
      settings: { enableAiFilter: true }
    },
    {
      id: '2',
      name: 'Brenda Smith',
      email: 'vicemayor@campus.edu',
      role: 'vice mayor',
      avatarUrl: imageMap['avatar-vice-mayor'],
      bio: 'Supporting our Mayor and working on initiatives to improve student life on campus.',
      settings: { enableAiFilter: false }
    },
    {
      id: '3',
      name: 'Charles Brown',
      email: 'secretary@campus.edu',
      role: 'secretary',
      avatarUrl: imageMap['avatar-secretary'],
      bio: 'Keeping our records straight and communication flowing. Minutes and agendas are my speciality.',
      settings: { enableAiFilter: false }
    },
    {
      id: '4',
      name: 'Diana Miller',
      email: 'auditor@campus.edu',
      role: 'auditor',
      avatarUrl: imageMap['avatar-auditor'],
      bio: 'Ensuring financial transparency and accountability for all student government activities.',
      settings: { enableAiFilter: false }
    },
    {
      id: '5',
      name: 'Admin User',
      email: 'solomonjohnmark8@gmmail.com',
      role: 'admin',
      avatarUrl: imageMap['avatar-admin'],
      bio: 'Campus administrator. Here to help manage the platform and ensure a safe environment for all.',
      settings: { enableAiFilter: true }
    },
    {
      id: '6',
      name: 'Eve Williams',
      email: 'representative@campus.edu',
      role: 'representative',
      avatarUrl: imageMap['avatar-rep'],
      bio: 'Representing the voice of the student body. Your concerns are my priority.',
      settings: { enableAiFilter: false }
    }
];

export const posts: Post[] = [
  {
    id: '1',
    authorId: '5', // Admin User
    type: 'announcement',
    title: 'Welcome to the New CampusConnect Platform!',
    content: 'We are thrilled to launch our new platform designed to bring our campus community closer together. Explore the features and let us know what you think!',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: '2',
    authorId: '1', // Mayor
    type: 'event',
    title: 'Town Hall Meeting',
    content: 'Join us for a campus-wide town hall meeting to discuss upcoming projects and initiatives. Your voice matters!',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    eventDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
  },
  {
    id: '3',
    authorId: '5', // Admin User
    type: 'assignment',
    title: 'Class Rep Reports Due',
    content: 'All class representatives must submit their monthly reports by the end of this week. Please use the standard template.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 4).toISOString(),
  },
    {
    id: '4',
    authorId: '4', // Auditor
    type: 'reminder',
    title: 'Budget Proposals for Next Semester',
    content: 'A friendly reminder that all budget proposals for clubs and organizations are due next Friday. Late submissions will not be considered.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

export const attendanceRecords: Record<string, Attendance[]> = {
    '1': [
        { date: '2024-05-01', status: 'present' },
        { date: '2024-05-08', status: 'present' },
        { date: '2024-05-15', status: 'absent' },
    ],
    '2': [
        { date: '2024-05-01', status: 'present' },
        { date: '2024-05-08', status: 'excused' },
        { date: '2024-05-15', status: 'present' },
    ],
};

export const fundRecords: Record<string, Fund[]> = {
    '1': [
        { id: 'f1', description: 'Student Fees Contribution', amount: 5000, type: 'income', date: '2024-05-01' },
        { id: 'f2', description: 'Event Supplies', amount: -350, type: 'expense', date: '2024-05-10' },
    ],
    '2': [
        { id: 'f3', description: 'Student Fees Contribution', amount: 5000, type: 'income', date: '2024-05-01' },
    ],
};

export const activityRecords: Record<string, Activity[]> = {
    '1': [
        { id: 'a1', name: 'Led Town Hall Meeting', date: '2024-05-10', description: 'Organized and presided over the campus-wide town hall.' },
        { id: 'a2', name: 'Initiated Clean Campus Drive', date: '2024-04-20', description: 'Launched a successful campaign for campus cleanliness.' },
    ],
    '2': [
        { id: 'a1', name: 'Assisted in Town Hall Meeting', date: '2024-05-10', description: 'Helped with logistics and outreach for the event.' },
    ],
};

export const allRoles: Role[] = [
  'mayor',
  'vice mayor',
  'secretary',
  'auditor',
  'pio',
  'sergeant-at-arms',
  'business manager',
  'escort',
  'muse',
  'representative',
  'admin'
];
