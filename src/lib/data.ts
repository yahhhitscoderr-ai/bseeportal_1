import { User, Post, StudentId, Attendance, Fund, Activity, Role } from './types';
import placeholderData from './placeholder-images.json';

const { placeholderImages } = placeholderData;

const findImage = (id: string) => placeholderImages.find(img => img.id === id)?.imageUrl || '';

export const studentIds: StudentId[] = [
    { studentId: 'ADMIN-001', pin: '001-ABC', isRegistered: true },
    { studentId: '2024-0001', pin: '1234', isRegistered: true },
    { studentId: '2024-0002', pin: '5678', isRegistered: true },
    { studentId: '2024-0003', pin: '9012', isRegistered: false },
    { studentId: '2024-0004', pin: '3456', isRegistered: false },
];

export const users: User[] = [
    {
      id: '1',
      studentId: '2024-0001',
      name: 'John Mayor',
      email: 'john.mayor@example.com',
      role: 'mayor',
      avatarUrl: findImage('avatar-mayor'),
      bio: 'Dedicated to leading our student body with integrity and passion. My goal is to foster a collaborative environment where every student can thrive. I am always open to new ideas and feedback.',
      settings: { enableAiFilter: false }
    },
    {
      id: '2',
      studentId: '2024-0002',
      name: 'Jane Vice',
      email: 'jane.vice@example.com',
      role: 'vice mayor',
      avatarUrl: findImage('avatar-vice-mayor'),
      bio: 'Supporting our Mayor and representing the student voice. I am committed to improving campus life and ensuring that all student concerns are heard and addressed effectively.',
      settings: { enableAiFilter: false }
    },
    {
      id: '3',
      name: 'Peter Secretary',
      email: 'peter.secretary@example.com',
      role: 'secretary',
      avatarUrl: findImage('avatar-secretary'),
      bio: 'Keeping our records straight and communication flowing. I handle all official documentation and make sure our meetings are productive and well-documented. Organization is my middle name.',
      settings: { enableAiFilter: false }
    },
     {
      id: '4',
      name: 'Susan Representative',
      email: 'susan.rep@example.com',
      role: 'representative',
      avatarUrl: findImage('avatar-rep'),
      bio: 'Advocating for my fellow students and bringing their ideas to the forefront. I am passionate about creating positive change and making our campus a better place for everyone.',
      settings: { enableAiFilter: false }
    },
    {
      id: '5',
      studentId: 'ADMIN-001',
      name: 'Admin User',
      email: 'solomonjohnmark8@gmail.com',
      role: 'admin',
      avatarUrl: "https://res.cloudinary.com/dichfnv5d/image/upload/v1759060852/gh8xei6mbr2idiasn0gb.png",
      bio: 'Campus administrator. Here to help manage the platform and ensure a safe environment for all.',
      settings: { enableAiFilter: true }
    },
];

export const posts: Post[] = [
  {
    id: '1',
    authorId: '1',
    type: 'announcement',
    title: 'Mid-term Town Hall Meeting',
    content: 'Join us for a town hall meeting to discuss the progress on our semester goals and to hear your feedback. Your voice matters!',
    createdAt: '2024-07-28T10:00:00Z'
  },
  {
    id: '2',
    authorId: '3',
    type: 'event',
    title: 'Annual Sports Fest',
    content: 'Get ready for the most exciting event of the year! The Annual Sports Fest is back with more games and bigger prizes. Sign up your team now!',
    createdAt: '2024-07-27T14:30:00Z',
    eventDate: '2024-08-15T09:00:00Z'
  },
  {
    id: '3',
    authorId: '4',
    type: 'assignment',
    title: 'Calculus III: Problem Set 5',
    content: 'Problem Set 5 is now available. Please submit your solutions on or before the deadline. Late submissions will not be accepted.',
    createdAt: '2024-07-26T18:00:00Z',
    dueDate: '2024-08-05T23:59:00Z'
  },
   {
    id: '4',
    authorId: '5',
    type: 'reminder',
    title: 'Campus Maintenance Schedule',
    content: 'Please be advised of the upcoming campus maintenance on August 1st. Some areas may have limited access. We apologize for any inconvenience.',
    createdAt: '2024-07-29T11:00:00Z'
  }
];

export const attendanceRecords: Record<string, Attendance[]> = {
    '1': [
        { date: '2024-07-01', status: 'present' },
        { date: '2024-07-08', status: 'present' },
        { date: '2024-07-15', status: 'absent' },
    ],
    '2': [
        { date: '2024-07-01', status: 'present' },
        { date: '2024-07-08', status: 'excused' },
        { date: '2024-07-15', status: 'present' },
    ],
    '3': [
        { date: '2024-07-01', status: 'present' },
        { date: '2024-07-08', status: 'present' },
        { date: '2024-07-15', status: 'present' },
    ],
    '4': [
        { date: '2024-07-01', status: 'absent' },
        { date: '2024-07-08', 'status': 'absent' },
        { date: '2024-07-15', status: 'present' },
    ]
};

export const fundRecords: Record<string, Fund[]> = {
    '1': [
        { id: 'fund-1', description: 'Semester Contribution', amount: 50, type: 'income', date: '2024-07-05' },
        { id: 'fund-2', description: 'Snacks for Meeting', amount: -15.50, type: 'expense', date: '2024-07-08' },
    ],
    '2': [
        { id: 'fund-3', description: 'Semester Contribution', amount: 50, type: 'income', date: '2024-07-05' },
    ],
    '3': [
        { id: 'fund-4', description: 'Semester Contribution', amount: 50, type: 'income', date: '2024-07-05' },
    ],
    '4': [
        { id: 'fund-5', description: 'Semester Contribution', amount: 50, type: 'income', date: '2024-07-05' },
        { id: 'fund-6', description: 'Printing of Flyers', amount: -25.00, type: 'expense', date: '2024-07-10' },
    ]
};

export const activityRecords: Record<string, Activity[]> = {
    '1': [
        { id: 'act-1', name: 'Led Town Hall', date: '2024-07-28', description: 'Organized and led the mid-term town hall meeting.' },
    ],
    '4': [
        { id: 'act-2', name: 'Student Survey', date: '2024-07-20', description: 'Conducted a campus-wide survey to gather student feedback.' },
    ]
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
  'student',
  'admin'
];

// Helper to get a user by email from mock data
export const getMockUserByEmail = (email: string): User | undefined => {
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

// Helper to get a user by ID from mock data
export const getMockUserById = (id: string): User | undefined => {
    return users.find(u => u.id === id);
}

// Helper to get student ID info
export const getMockStudentId = (studentId: string) => {
    return studentIds.find(id => id.studentId === studentId);
}

// Helper to get all users
export const getAllMockUsers = (): User[] => {
    return users;
}

// Helper to get all student IDs
export const getAllMockStudentIds = (): StudentId[] => {
    return studentIds;
}
