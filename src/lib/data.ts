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
      id: '5',
      name: 'Admin User',
      email: 'solomonjohnmark8@gmmail.com',
      role: 'admin',
      avatarUrl: imageMap['avatar-admin'],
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
