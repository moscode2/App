import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';
import { Post, Event, Comment, FamilyMember } from '@/types';
import { useAuth } from './AuthContext';

interface FamilyContextType {
  posts: Post[];
  events: Event[];
  familyMembers: FamilyMember[];
  addPost: (content: string, imageUrl?: string) => Promise<void>;
  likePost: (postId: string) => Promise<void>;
  addComment: (postId: string, content: string) => Promise<void>;
  addEvent: (event: Omit<Event, 'id' | 'createdAt' | 'attendees' | 'rsvps' | 'createdBy'>) => Promise<void>;
  rsvpEvent: (eventId: string, status: 'yes' | 'no' | 'maybe') => Promise<void>;
  isLoading: boolean;
}

const POSTS_KEY = '@rajore_posts';
const EVENTS_KEY = '@rajore_events';
const FAMILY_KEY = '@rajore_family';

const mockFamilyTree: FamilyMember[] = [
  {
    id: '1',
    name: 'Joseph Rajore',
    role: 'parent',
    profilePhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    children: [
      {
        id: '3',
        name: 'Amit Rajore',
        role: 'child',
        parentId: '1',
        profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
        children: [
          {
            id: '5',
            name: 'Arjun Rajore',
            role: 'grandchild',
            parentId: '3',
            profilePhoto: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&h=100&fit=crop',
          },
          {
            id: '6',
            name: 'Anaya Rajore',
            role: 'grandchild',
            parentId: '3',
            profilePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
          },
        ],
      },
      {
        id: '4',
        name: 'Priya Rajore',
        role: 'child',
        parentId: '1',
        profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
        children: [
          {
            id: '7',
            name: 'Riya Rajore',
            role: 'grandchild',
            parentId: '4',
            profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    name: 'Sunita Rajore',
    role: 'parent',
    profilePhoto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop',
    children: [
      {
        id: '3',
        name: 'Amit Rajore',
        role: 'child',
        parentId: '2',
        profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      },
      {
        id: '4',
        name: 'Priya Rajore',
        role: 'child',
        parentId: '2',
        profilePhoto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      },
    ],
  },
];

export const [FamilyProvider, useFamily] = createContextHook<FamilyContextType>(() => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(mockFamilyTree);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [postsData, eventsData, familyData] = await Promise.all([
        AsyncStorage.getItem(POSTS_KEY),
        AsyncStorage.getItem(EVENTS_KEY),
        AsyncStorage.getItem(FAMILY_KEY),
      ]);

      if (postsData) setPosts(JSON.parse(postsData));
      if (eventsData) setEvents(JSON.parse(eventsData));
      if (familyData) setFamilyMembers(JSON.parse(familyData));
    } finally {
      setIsLoading(false);
    }
  };

  const savePosts = async (newPosts: Post[]) => {
    try {
      await AsyncStorage.setItem(POSTS_KEY, JSON.stringify(newPosts));
      setPosts(newPosts);
    } catch (error) {
      console.error('Failed to save posts:', error);
    }
  };

  const saveEvents = async (newEvents: Event[]) => {
    try {
      await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(newEvents));
      setEvents(newEvents);
    } catch (error) {
      console.error('Failed to save events:', error);
    }
  };

  const addPost = async (content: string, imageUrl?: string) => {
    if (!user) return;

    const newPost: Post = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userPhoto: user.profilePhoto,
      userRole: user.role,
      content,
      imageUrl,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    const updatedPosts = [newPost, ...posts];
    await savePosts(updatedPosts);
  };

  const likePost = async (postId: string) => {
    if (!user) return;

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        const likes = post.likes.includes(user.id)
          ? post.likes.filter(id => id !== user.id)
          : [...post.likes, user.id];
        return { ...post, likes };
      }
      return post;
    });

    await savePosts(updatedPosts);
  };

  const addComment = async (postId: string, content: string) => {
    if (!user) return;

    const newComment: Comment = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      userPhoto: user.profilePhoto,
      content,
      createdAt: new Date().toISOString(),
    };

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return { ...post, comments: [...post.comments, newComment] };
      }
      return post;
    });

    await savePosts(updatedPosts);
  };

  const addEvent = async (event: Omit<Event, 'id' | 'createdAt' | 'attendees' | 'rsvps' | 'createdBy'>) => {
    if (!user) return;

    const newEvent: Event = {
      ...event,
      id: Date.now().toString(),
      createdBy: user.id,
      attendees: [],
      rsvps: [],
      createdAt: new Date().toISOString(),
    };

    const updatedEvents = [newEvent, ...events];
    await saveEvents(updatedEvents);
  };

  const rsvpEvent = async (eventId: string, status: 'yes' | 'no' | 'maybe') => {
    if (!user) return;

    const updatedEvents = events.map(event => {
      if (event.id === eventId) {
        const existingRsvpIndex = event.rsvps.findIndex(r => r.userId === user.id);
        const rsvps = [...event.rsvps];
        
        if (existingRsvpIndex >= 0) {
          rsvps[existingRsvpIndex] = { userId: user.id, status };
        } else {
          rsvps.push({ userId: user.id, status });
        }

        const attendees = status === 'yes' 
          ? [...new Set([...event.attendees, user.id])]
          : event.attendees.filter(id => id !== user.id);

        return { ...event, rsvps, attendees };
      }
      return event;
    });

    await saveEvents(updatedEvents);
  };

  return {
    posts,
    events,
    familyMembers,
    addPost,
    likePost,
    addComment,
    addEvent,
    rsvpEvent,
    isLoading,
  };
});
