import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  loginAsGuest: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  loginAsGuest: () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if there's a guest session in localStorage
    const savedGuest = localStorage.getItem('quiz_guest');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const isAdminEmail = firebaseUser.email === 'karthik20060902@gmail.com';
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || 'Guest Explorer',
            email: firebaseUser.email || '',
            role: isAdminEmail ? UserRole.ADMIN : UserRole.USER,
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          setProfile(newProfile);
        }
      } else if (savedGuest) {
        const guestData = JSON.parse(savedGuest);
        setUser({ uid: 'guest-user', displayName: guestData.name } as any);
        setProfile({
          uid: 'guest-user',
          displayName: guestData.name,
          email: 'guest@example.com',
          role: UserRole.USER,
          createdAt: new Date().toISOString(),
        });
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginAsGuest = () => {
    const guestProfile = {
      name: 'Guest Explorer',
      loginTime: new Date().toISOString()
    };
    localStorage.setItem('quiz_guest', JSON.stringify(guestProfile));
    setUser({ uid: 'guest-user', displayName: guestProfile.name } as any);
    setProfile({
      uid: 'guest-user',
      displayName: guestProfile.name,
      email: 'guest@example.com',
      role: UserRole.USER,
      createdAt: guestProfile.loginTime,
    });
  };

  const logout = async () => {
    localStorage.removeItem('quiz_guest');
    await auth.signOut();
    setUser(null);
    setProfile(null);
  };

  const isAdmin = profile?.role === UserRole.ADMIN;

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, loginAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
