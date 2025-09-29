import { User, Post, StudentId, Attendance, Fund, Activity, Role } from './types';
import placeholderData from './placeholder-images.json';

const { placeholderImages } = placeholderData;

const findImage = (id: string) => placeholderImages.find(img => img.id === id)?.imageUrl || '';

export const studentIds: StudentId[] = [
    { studentId: 'ADMIN-001', pin: '001-ABC', isRegistered: true, role: 'admin' },
    { studentId: '2024-0001', pin: '1234', isRegistered: true, role: 'mayor' },
    { studentId: '2024-0002', pin: '5678', isRegistered: true, role: 'vice mayor' },
    { studentId: '2024-0003', pin: '9012', isRegistered: false, role: 'student' },
    { studentId: '2024-0004', pin: '3456', isRegistered: false, role: 'student' },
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

export const posts: Post[] = [];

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
