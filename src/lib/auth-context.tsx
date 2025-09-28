
"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from './types';
import { useRouter, usePathname } from 'next/navigation';
import { ThirdPartyEmailPasswordAuth } from 'supertokens-auth-react/recipe/thirdpartyemailpassword';
import { SessionAuth } from 'supertokens-auth-react/recipe/session';
import { User as SuperTokensUser } from "supertokens-auth-react/lib/build/recipe/thirdpartyemailpassword";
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

// A placeholder for fetching user profile from a database
async function getProfileFromDb(supertokensUser: SuperTokensUser): Promise<User | null> {
    // In a real app, you would fetch this from your database
    // using the supertokensUser.id
    console.log("Looking for user profile for:", supertokensUser.email)
    const mockUser = getMockUserByEmail(supertokensUser.email);
    if (mockUser) {
        console.log("Found mock user:", mockUser.name);
        return mockUser;
    }
    
    // This case might happen if a user is created in SuperTokens but not in our mock DB.
    // In a real app, this would indicate a data inconsistency issue.
    // For this mock setup, we'll log an error and return null.
    console.error(`Inconsistent data: SuperTokens user ${supertokensUser.email} exists but no mock profile found.`);
    return null;
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    async function checkSession() {
      if (await SessionAuth.doesSessionExist()) {
        try {
            setLoading(true);
            const supertokensUser = await ThirdPartyEmailPasswordAuth.getUser();
            if(supertokensUser){
                const profile = await getProfileFromDb(supertokensUser);
                if (profile) {
                    setUser(profile);
                } else {
                    // Profile not found, could be an admin who doesn't have a regular profile
                    // or a data inconsistency. For now, we log out to be safe.
                    console.warn(`Profile for ${supertokensUser.email} not found in mock DB. Logging out.`);
                    await logout();
                }
            } else {
                setUser(null);
            }
        } catch(err) {
            console.error("Error fetching user session", err);
            setUser(null);
        } finally {
            setLoading(false);
        }
      } else {
        setUser(null);
        setLoading(false);
      }
    }
    checkSession();
  }, [pathname]); // Re-check session on route change

  const login = async (email: string, password?: string): Promise<LoginResult> => {
    if (!password) {
        return { success: false, error: "Password is required" };
    }
    try {
      const response = await ThirdPartyEmailPasswordAuth.emailPasswordSignIn({
        formFields: [{ id: "email", value: email }, { id: "password", value: password }]
      });
      if (response.status === "OK") {
        const profile = await getProfileFromDb(response.user);
        if (profile) {
            setUser(profile);
            router.push("/dashboard");
            return { success: true };
        } else {
            return { success: false, error: "Login successful, but profile not found." };
        }
      } else if (response.status === "WRONG_CREDENTIALS_ERROR") {
        return { success: false, error: "Invalid email or password." };
      } else {
        return { success: false, error: "An unknown error occurred during login." };
      }
    } catch (err: any) {
        return { success: false, error: err.message || "An unknown error occurred." };
    }
  };

  const logout = async () => {
    setLoading(true);
    await SessionAuth.signOut();
    setUser(null);
    router.push('/');
    setLoading(false);
  };

  const register = async (email: string, password?: string, options?: { name: string, studentId: string }) => {
    if (!password || !options) {
      return { error: 'Password and options are required.' };
    }
    const { name, studentId } = options;
    try {
        const response = await ThirdPartyEmailPasswordAuth.emailPasswordSignUp({
            formFields: [
                { id: "email", value: email },
                { id: "password", value: password }
            ]
        });

        if (response.status === "OK") {
            // After successful signup, you would typically create a profile in your own database.
            // For this example, we'll add the new user to our mock data array.
            const newUser: User = {
                id: response.user.id,
                name: name,
                email: email,
                studentId: studentId,
                role: 'student',
                avatarUrl: `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(name)}`,
                bio: '',
                settings: { enableAiFilter: false }
            };
            // This is a mock of saving to the DB.
            mockUsers.push(newUser);
            
            // Now, you would also update the student ID to mark it as registered.
            console.log(`User ${response.user.id} signed up. You should now mark studentId ${studentId} as registered.`);

            setUser(newUser);
            router.push("/dashboard");
            return {};
        } else if (response.status === "FIELD_ERROR") {
             const emailError = response.formFields.find(f => f.id === "email")?.error;
             return { error: emailError || "Registration failed." };
        } else {
             return { error: "An unknown error occurred during registration." };
        }

    } catch (err: any) {
        return { error: err.message || "An unknown error occurred." };
    }
  };
  
  const updateUser = (updatedUser: User) => {
    // This is where you would make an API call to your backend
    // to update the user's profile in your database.
    // For now, we just optimistically update the local state.
    setUser(updatedUser);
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
