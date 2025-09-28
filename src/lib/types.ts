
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
  role: Role;
  userId?: string | null;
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
    id:string;
    name: string;
    date: string;
    description: string;
}

// This represents the structure of your 'profiles' table.
export interface Profile {
  id: string; // This is the UUID from auth.users
  name: string;
  email: string;
  role: Role;
  bio?: string;
  avatar_url?: string;
  enable_ai_filter?: boolean;
  student_id?: string; // This links back to the student_ids table.
}

// This represents the structure of your 'student_ids' table.
export interface StudentIdTable {
    student_id: string;
    pin: string;
    is_registered: boolean;
    role: Role;
    user_id?: string; // This is the foreign key to auth.users.id
    created_at?: string;
}
