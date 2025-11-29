import { User, UserRole } from '../types';
import { logAuditEvent } from './auditService';
import { AuditEventType } from '../types/auditTypes';

const USERS_STORAGE_KEY = 'cms_users';

interface RegisterUserData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Get all registered users
export const getAllUsers = (): User[] => {
  try {
    const stored = localStorage.getItem(USERS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading users:', error);
  }
  
  // Return default users if no stored users
  return getDefaultUsers();
};

// Save users to storage
const saveUsers = (users: User[]): void => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users:', error);
  }
};

// Get default demo users
const getDefaultUsers = (): User[] => {
  return [
    {
      id: 'user_manager_1',
      name: 'Samir',
      email: 'samir@example.com',
      role: UserRole.MANAGER,
      avatarUrl: 'https://ui-avatars.com/api/?name=Samir&background=3b82f6&color=ffffff&size=150&bold=true'
    },
    {
      id: 'user_engineer_1',
      name: 'Alex Rodriguez',
      email: 'alex@example.com',
      role: UserRole.ENGINEER,
      avatarUrl: 'https://ui-avatars.com/api/?name=Alex+Rodriguez&background=10b981&color=ffffff&size=150&bold=true'
    },
    {
      id: 'user_engineer_2',
      name: 'Jordan Kim',
      email: 'jordan@example.com',
      role: UserRole.ENGINEER,
      avatarUrl: 'https://ui-avatars.com/api/?name=Jordan+Kim&background=f59e0b&color=ffffff&size=150&bold=true'
    },
    {
      id: 'user_requester_1',
      name: 'Taylor Smith',
      email: 'taylor@example.com',
      role: UserRole.REQUESTER,
      avatarUrl: 'https://ui-avatars.com/api/?name=Taylor+Smith&background=8b5cf6&color=ffffff&size=150&bold=true'
    },
    {
      id: 'user_requester_2',
      name: 'Casey Johnson',
      email: 'casey@example.com',
      role: UserRole.REQUESTER,
      avatarUrl: 'https://ui-avatars.com/api/?name=Casey+Johnson&background=ef4444&color=ffffff&size=150&bold=true'
    }
  ];
};

// Generate avatar URL based on name
const generateAvatarUrl = (name: string): string => {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();
  
  // Use a service like UI Avatars for generated avatars
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=3b82f6&color=ffffff&size=150&bold=true`;
};

// Generate unique user ID
const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Check if email already exists
export const emailExists = (email: string): boolean => {
  const users = getAllUsers();
  return users.some(user => user.email.toLowerCase() === email.toLowerCase());
};

// Register a new user
export const registerUser = async (userData: RegisterUserData): Promise<User> => {
  // Validate input
  if (!userData.name.trim()) {
    throw new Error('Name is required');
  }
  
  if (!userData.email.trim()) {
    throw new Error('Email is required');
  }
  
  if (!userData.password || userData.password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userData.email)) {
    throw new Error('Please enter a valid email address');
  }
  
  // Check if email already exists
  if (emailExists(userData.email)) {
    throw new Error('An account with this email already exists');
  }
  
  // Create new user
  const newUser: User = {
    id: generateUserId(),
    name: userData.name.trim(),
    email: userData.email.toLowerCase().trim(),
    role: userData.role,
    avatarUrl: generateAvatarUrl(userData.name.trim())
  };
  
  // Get existing users and add new user
  const users = getAllUsers();
  users.push(newUser);
  
  // Save updated users list
  saveUsers(users);
  
  // Store password separately (in production, this would be hashed and stored securely)
  const passwordKey = `cms_password_${newUser.id}`;
  try {
    localStorage.setItem(passwordKey, userData.password); // In production: hash this!
  } catch (error) {
    console.error('Error storing password:', error);
  }
  
  // Log the registration event
  try {
    logAuditEvent(
      AuditEventType.USER_LOGIN, // We'll use this for registration too
      'New user account created',
      newUser,
      {
        registrationMethod: 'form',
        userRole: userData.role,
        timestamp: new Date().toISOString()
      }
    );
  } catch (error) {
    console.error('Error logging registration:', error);
  }
  
  return newUser;
};

// Get user by email (for login)
export const getUserByEmail = (email: string): User | null => {
  const users = getAllUsers();
  return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
};

// Validate user password
export const validateUserPassword = (userId: string, password: string): boolean => {
  try {
    const passwordKey = `cms_password_${userId}`;
    const storedPassword = localStorage.getItem(passwordKey);
    return storedPassword === password;
  } catch (error) {
    console.error('Error validating password:', error);
    return false;
  }
};

// Update user profile
export const updateUserProfile = (userId: string, updates: Partial<Pick<User, 'name' | 'email'>>): User | null => {
  const users = getAllUsers();
  const userIndex = users.findIndex(user => user.id === userId);
  
  if (userIndex === -1) {
    return null;
  }
  
  // Check if email is being changed and if it already exists
  if (updates.email && updates.email !== users[userIndex].email) {
    if (emailExists(updates.email)) {
      throw new Error('An account with this email already exists');
    }
  }
  
  // Update user
  users[userIndex] = {
    ...users[userIndex],
    ...updates,
    email: updates.email?.toLowerCase().trim() || users[userIndex].email
  };
  
  saveUsers(users);
  return users[userIndex];
};

// Delete user account
export const deleteUser = (userId: string): boolean => {
  try {
    const users = getAllUsers();
    const filteredUsers = users.filter(user => user.id !== userId);
    
    if (filteredUsers.length === users.length) {
      return false; // User not found
    }
    
    saveUsers(filteredUsers);
    
    // Remove password
    const passwordKey = `cms_password_${userId}`;
    localStorage.removeItem(passwordKey);
    
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    return false;
  }
};

// Initialize default users if none exist
export const initializeDefaultUsers = (): void => {
  const existingUsers = getAllUsers();
  if (existingUsers.length === 0) {
    const defaultUsers = getDefaultUsers();
    saveUsers(defaultUsers);
    
    // Set specific passwords for each user
    const passwords = {
      'user_manager_1': 'TopGBigDawg',      // Samir's password
      'user_engineer_1': 'engineer123',      // Alex's password
      'user_engineer_2': 'jordan456',        // Jordan's password
      'user_requester_1': 'taylor789',       // Taylor's password
      'user_requester_2': 'casey321'         // Casey's password
    };
    
    defaultUsers.forEach(user => {
      const passwordKey = `cms_password_${user.id}`;
      const password = passwords[user.id as keyof typeof passwords] || 'password';
      localStorage.setItem(passwordKey, password);
    });
  }
};
