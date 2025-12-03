import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string) => Promise<boolean>;
  updateProfile: (profile: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const STORAGE_KEY = '@rajore_user';
const USERS_KEY = '@rajore_users';

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEY);
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUser = async (userData: User) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Failed to save user:', error);
    }
  };

  const getUsersDb = async (): Promise<{ [email: string]: { password: string; user: User } }> => {
    try {
      const data = await AsyncStorage.getItem(USERS_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  };

  const saveUsersDb = async (users: { [email: string]: { password: string; user: User } }) => {
    try {
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Failed to save users db:', error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const users = await getUsersDb();
      const userData = users[email.toLowerCase()];
      
      if (userData && userData.password === password) {
        await saveUser(userData.user);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const signup = async (email: string, password: string): Promise<boolean> => {
    try {
      const users = await getUsersDb();
      const emailLower = email.toLowerCase();
      
      if (users[emailLower]) {
        return false;
      }

      const newUser: User = {
        id: Date.now().toString(),
        email: emailLower,
        name: '',
        age: 0,
        gender: 'other',
        role: 'child',
        createdAt: new Date().toISOString(),
      };

      users[emailLower] = {
        password,
        user: newUser,
      };

      await saveUsersDb(users);
      await saveUser(newUser);
      return true;
    } catch (error) {
      console.error('Signup failed:', error);
      return false;
    }
  };

  const updateProfile = async (profile: Partial<User>) => {
    if (!user) return;

    try {
      const updatedUser = { ...user, ...profile };
      const users = await getUsersDb();
      const emailLower = user.email.toLowerCase();
      
      if (users[emailLower]) {
        users[emailLower].user = updatedUser;
        await saveUsersDb(users);
      }

      await saveUser(updatedUser);
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return {
    user,
    isLoading,
    login,
    signup,
    updateProfile,
    logout,
    isAuthenticated: user !== null && user.name !== '',
  };
});
