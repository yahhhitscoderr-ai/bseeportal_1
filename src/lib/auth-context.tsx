"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, StudentId } from './types';
import { users as mockUsers, studentIds as mockStudentIds } from './data';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  validateStudentId: (studentId: string, pin: string) => Promise<boolean>;
  register: (studentId: string, email: string, name: string) => Promise<boolean>;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('campus-connect-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Could not parse user from localStorage", error);
      localStorage.removeItem('campus-connect-user');
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password?: string): Promise<boolean> => {
    setLoading(true);
    // In a real app, you'd verify the password. Here we just find the user.
    const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('campus-connect-user', JSON.stringify(foundUser));
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('campus-connect-user');
    router.push('/');
  };

  const validateStudentId = async (studentId: string, pin: string): Promise<boolean> => {
    const record = mockStudentIds.find(
      (id) => id.studentId === studentId && id.pin === pin
    );
    return !!record && !record.isRegistered;
  };

  const register = async (studentId: string, email: string, name: string): Promise<boolean> => {
    // This is a simulation of Supabase registration and email confirmation.
    // In a real app, this would create a user in Supabase and send a confirmation email.
    // Here, we just mark the student ID as registered.
    const studentRecord = mockStudentIds.find(id => id.studentId === studentId);
    if (studentRecord) {
      studentRecord.isRegistered = true;
    }
    console.log(`Simulating registration for ${name} (${email}) with Student ID ${studentId}.`);
    console.log("In a real app, an email confirmation would be sent.");
    return true;
  };
  
  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('campus-connect-user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, validateStudentId, register, updateUser }}>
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
