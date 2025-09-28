
export type Role = 
  | 'admin'
  | 'mayor'
  | 'vice mayor'
  | 'secretary'
  | 'auditor'
  | 'pio'
  | 'sergeant-at-arms'
  | 'business manager'
  | 'escort'
  | 'muse'
  | 'representative'
  | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: Role;
  bio: string;
  settings: {
    enableAiFilter: boolean;
  }
  studentId?: string;
}

export interface StudentId {
  studentId: string;
  pin: string;
  isRegistered: boolean;
  userId?: string | null;
  userName?: string | null;
  // Role is not part of student_ids table
}

export type PostType = 'announcement' | 'assignment' | 'project' | 'reminder' | 'event';

export interface Post {
  id: string;
  authorId: string;
  type: PostType;
  title: string;
  content: string;
  createdAt: string;
  dueDate?: string;
  eventDate?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage: Message;
}

export interface Attendance {
    date: string;
    status: 'present' | 'absent' | 'excused';
}

export interface Fund {
    id: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    date: string;
}

export interface Activity {
    id: string;
    name: string;
    date: string;
    description: string;
}

// This represents the structure of your 'profiles' table.
export interface Profile {
  id: string; // This is the UUID from auth.users
  name: string;
  role: Role;
  bio?: string;
  avatar_url?: string;
  enable_ai_filter?: boolean;
  student_id?: string; // This links back to the student_ids table.
}
