
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter, usePathname } from 'next/navigation';
import { getMockUserByEmail, users as mockUsers } from './data';

interface LoginResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<LoginResult>;
  logout: () => void;
  register: (email: string, password?: string, options?: { name: string, studentId: string }) => Promise<{ error?: string }>;
  updateUser: (updatedUser: User) => void;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // This is a mock session check. In a real app, you'd verify a token.
    const checkSession = () => {
      setLoading(true);
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const fullUser = getMockUserByEmail(parsedUser.email);
        setUser(fullUser || null);
      }
      setLoading(false);
    };
    checkSession();
  }, []);

  const login = async (email: string, password?: string): Promise<LoginResult> => {
    // This is a mock login.
    const foundUser = getMockUserByEmail(email);

    // In a real app, you'd also verify the password.
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('user', JSON.stringify({ email: foundUser.email }));
      return { success: true };
    } else {
      return { success: false, error: "Invalid email or password." };
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('user');
    router.push('/');
  };

  const register = async (email: string, password?: string, options?: { name: string, studentId: string }) => {
    if (!password || !options) {
      return { error: 'Password and options are required.' };
    }
    const { name, studentId } = options;

    if (getMockUserByEmail(email)) {
        return { error: 'This email address is already registered.' };
    }

    const newUser: User = {
        id: (mockUsers.length + 1).toString(),
        name: name,
        email: email,
        studentId: studentId,
        role: 'student',
        avatarUrl: `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
        bio: '',
        settings: { enableAiFilter: false }
    };
    
    mockUsers.push(newUser);
    
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify({ email: newUser.email }));
    
    return {};
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify({ email: updatedUser.email }));
    console.log("Updated user (local state):", updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, updateUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
