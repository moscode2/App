export type UserRole = 'parent' | 'child' | 'grandchild';

export type Gender = 'male' | 'female' | 'other';

export interface User {
  id: string;
  email: string;
  name: string;
  age: number;
  gender: Gender;
  role: UserRole;
  phoneNumber?: string;
  profilePhoto?: string;
  parentId?: string;
  bio?: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: UserRole;
  profilePhoto?: string;
  children?: FamilyMember[];
  parentId?: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  userRole: UserRole;
  content: string;
  imageUrl?: string;
  voiceNoteUrl?: string;
  likes: string[];
  comments: Comment[];
  createdAt: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location?: string;
  createdBy: string;
  attendees: string[];
  rsvps: {
    userId: string;
    status: 'yes' | 'no' | 'maybe';
  }[];
  reminder: boolean;
  createdAt: string;
}
