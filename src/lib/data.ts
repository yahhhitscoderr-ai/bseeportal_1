import { User, Post, StudentId, Attendance, Fund, Activity, Role } from './types';

export const studentIds: StudentId[] = [
    { studentId: 'ADMIN-001', pin: '001-ABC', isRegistered: true },
];

export const users: User[] = [
    {
      id: '5',
      name: 'Admin User',
      email: 'solomonjohnmark8@gmail.com',
      role: 'admin',
      avatarUrl: "https://images.unsplash.com/photo-1604230006726-d288206e60ab?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxmcmllbmRseSUyMHBlcnNvbnxlbnwwfHx8fDE3NTg5NzMxNzV8MA&ixlib=rb-4.1.0&q=80&w=1080",
      bio: 'Campus administrator. Here to help manage the platform and ensure a safe environment for all.',
      settings: { enableAiFilter: true }
    },
];

export const posts: Post[] = [
 
];

export const attendanceRecords: Record<string, Attendance[]> = {
   
};

export const fundRecords: Record<string, Fund[]> = {
    
};

export const activityRecords: Record<string, Activity[]> = {
    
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
