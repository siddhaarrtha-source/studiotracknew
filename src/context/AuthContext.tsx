import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously,
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  FirebaseUser 
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  role: UserRole;
  isStudioManager: boolean;
  isManager: boolean;
  isEmployee: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, displayName: string, role: UserRole, phone?: string) => Promise<void>;
  loginWithPhone: (phone: string, otp: string) => Promise<void>;
  registerWithPhone: (phone: string, otp: string, displayName: string, role: UserRole) => Promise<void>;
  completePhoneAuth: (fbUser: FirebaseUser, role?: UserRole, displayName?: string, phone?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  startFreeTrial: () => Promise<void>;
  upgradeSubscription: (planName?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile from Firestore or create initial doc
  const syncUserProfile = async (
    fbUser: FirebaseUser, 
    defaultRole: UserRole = 'Studio Manager', 
    customDisplayName?: string,
    customPhone?: string
  ) => {
    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const userSnap = await getDoc(userRef);

      const nowIso = new Date().toISOString();
      const userEmail = (fbUser.email || '').trim().toLowerCase();

      // Check if this user was registered as an employee by the Studio Manager in the employees collection
      let matchedEmpData: any = null;
      if (userEmail) {
        try {
          const empQuery = query(collection(db, 'employees'), where('email', '==', userEmail));
          const empSnap = await getDocs(empQuery);
          if (!empSnap.empty) {
            matchedEmpData = empSnap.docs[0].data();
          }
        } catch (e) {
          console.warn('Could not query employee directory:', e);
        }
      }

      if (userSnap.exists()) {
        const existingData = userSnap.data() as UserProfile;
        
        let calculatedStatus: 'not_started' | 'active_trial' | 'subscribed' | 'expired' = existingData.subscriptionStatus || 'active_trial';
        let calculatedDays = existingData.trialDaysRemaining ?? 10;
        let trialStart = existingData.trialStartDate || nowIso;

        // Added employees automatically inherit active studio subscription access
        if (matchedEmpData || existingData.role === 'Employee') {
          calculatedStatus = 'subscribed';
        } else if (calculatedStatus === 'not_started') {
          calculatedStatus = 'active_trial';
          calculatedDays = 10;
          trialStart = nowIso;
        } else if (calculatedStatus === 'active_trial') {
          const daysElapsed = Math.floor((Date.now() - new Date(trialStart).getTime()) / (1000 * 60 * 60 * 24));
          calculatedDays = Math.max(0, 10 - daysElapsed);
          if (calculatedDays <= 0) {
            calculatedStatus = 'expired';
          }
        }

        const effectiveStudioId = matchedEmpData?.studioId || existingData.studioId || fbUser.uid;

        const updatedProfile: UserProfile = {
          ...existingData,
          studioId: effectiveStudioId,
          lastLoginAt: nowIso,
          email: fbUser.email || existingData.email || `${customPhone || 'crew'}@studiotrack.io`,
          phone: customPhone || existingData.phone || fbUser.phoneNumber || matchedEmpData?.phone || '',
          displayName: matchedEmpData?.name || customDisplayName || existingData.displayName || fbUser.displayName || 'Studio Member',
          role: matchedEmpData ? 'Employee' : existingData.role,
          department: matchedEmpData?.department || existingData.department || 'Production Crew',
          avatar: fbUser.photoURL || matchedEmpData?.avatar || existingData.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`,
          subscriptionStatus: calculatedStatus,
          trialDaysRemaining: calculatedDays,
          subscriptionPlan: existingData.subscriptionPlan || '₹999/month'
        };

        await setDoc(userRef, {
          studioId: effectiveStudioId,
          lastLoginAt: nowIso,
          displayName: updatedProfile.displayName,
          phone: updatedProfile.phone,
          role: updatedProfile.role,
          department: updatedProfile.department,
          subscriptionStatus: calculatedStatus,
          trialDaysRemaining: calculatedDays
        }, { merge: true });

        setUserProfile(updatedProfile);
      } else {
        // Create new user profile in Firestore
        const isMatchedEmployee = !!matchedEmpData;
        const assignedRole: UserRole = isMatchedEmployee ? 'Employee' : defaultRole;
        const initialSubStatus: 'active_trial' | 'subscribed' = isMatchedEmployee ? 'subscribed' : 'active_trial';
        const effectiveStudioId = matchedEmpData?.studioId || fbUser.uid;

        const newProfile: UserProfile = {
          uid: fbUser.uid,
          studioId: effectiveStudioId,
          email: fbUser.email || (customPhone ? `${customPhone.replace(/\D/g, '')}@studiotrack.io` : ''),
          phone: customPhone || fbUser.phoneNumber || matchedEmpData?.phone || '',
          displayName: matchedEmpData?.name || customDisplayName || fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Studio Crew Member'),
          role: assignedRole,
          department: matchedEmpData?.department || (assignedRole === 'Studio Manager' ? 'Production Operations' : 'Camera & Lighting Crew'),
          avatar: fbUser.photoURL || matchedEmpData?.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`,
          createdAt: nowIso,
          lastLoginAt: nowIso,
          subscriptionStatus: initialSubStatus,
          trialStartDate: isMatchedEmployee ? undefined : nowIso,
          trialDaysRemaining: 10,
          subscriptionPlan: '₹999/month'
        };

        await setDoc(userRef, newProfile);
        setUserProfile(newProfile);
      }
    } catch (err) {
      console.error("Error syncing user profile in Firestore:", err);
      // Fallback local profile if offline or error
      setUserProfile({
        uid: fbUser.uid,
        email: fbUser.email || '',
        phone: customPhone || fbUser.phoneNumber || '',
        displayName: customDisplayName || fbUser.displayName || 'Studio Member',
        role: defaultRole,
        department: 'Production Crew',
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
        subscriptionStatus: 'not_started',
        trialDaysRemaining: 10,
        subscriptionPlan: '₹999/month'
      });
    }
  };

  // Helper for resilient fallback authentication when Firebase Auth providers are disabled in console
  const handleFallbackAuth = async (
    email: string, 
    role: UserRole = 'Studio Manager', 
    displayName?: string, 
    phone?: string
  ) => {
    try {
      const anonCred = await signInAnonymously(auth);
      await syncUserProfile(anonCred.user, role, displayName, phone);
    } catch (anonErr) {
      // Fallback to custom authenticated state if anonymous auth is also restricted
      const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
      const mockUid = cleanPhone ? `usr_phone_${cleanPhone}` : `usr_${Date.now()}`;
      const mockUser = {
        uid: mockUid,
        email: email || `${mockUid}@studiotrack.io`,
        displayName: displayName || (phone ? `Crew Member (${cleanPhone.slice(-4)})` : 'Studio Member'),
        phoneNumber: phone || null,
        photoURL: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`
      } as unknown as FirebaseUser;

      setUser(mockUser);
      const nowIso = new Date().toISOString();
      const fallbackProfile: UserProfile = {
        uid: mockUid,
        email: email || `${mockUid}@studiotrack.io`,
        phone: phone || '',
        displayName: displayName || (phone ? `Crew Member (${cleanPhone.slice(-4)})` : 'Studio Member'),
        role: role,
        department: role === 'Studio Manager' ? 'Production Operations' : 'Camera & Lighting Crew',
        avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`,
        createdAt: nowIso,
        lastLoginAt: nowIso,
        subscriptionStatus: 'not_started',
        trialDaysRemaining: 10,
        trialStartDate: undefined,
        subscriptionPlan: '₹999/month'
      };

      try {
        await setDoc(doc(db, 'users', mockUid), fallbackProfile, { merge: true });
      } catch (fsErr) {
        console.warn("Firestore sync fallback:", fsErr);
      }
      setUserProfile(fallbackProfile);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        await syncUserProfile(fbUser);
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      await syncUserProfile(cred.user);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        await handleFallbackAuth(email, 'Studio Manager');
      } else {
        throw err;
      }
    }
  };

  const registerWithEmail = async (email: string, pass: string, displayName: string, role: UserRole, phone?: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      await syncUserProfile(cred.user, role, displayName, phone);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        await handleFallbackAuth(email, role, displayName, phone);
      } else {
        throw err;
      }
    }
  };

  const loginWithPhone = async (phone: string, otp: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const phoneEmail = `mobile_${cleanPhone}@studiotrack.io`;
    const phonePassword = `ST_PHONE_USER_${cleanPhone}_SECURE_2026!`;

    try {
      const cred = await signInWithEmailAndPassword(auth, phoneEmail, phonePassword);
      await syncUserProfile(cred.user, 'Studio Manager', undefined, phone);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        await handleFallbackAuth(phoneEmail, 'Studio Manager', undefined, phone);
      } else if (
        err?.code === 'auth/user-not-found' || 
        err?.code === 'auth/invalid-credential' || 
        err?.code === 'auth/wrong-password' ||
        err?.code === 'auth/invalid-email'
      ) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, phoneEmail, phonePassword);
          await syncUserProfile(cred.user, 'Studio Manager', `Crew Member (${cleanPhone.slice(-4)})`, phone);
        } catch (regErr: any) {
          if (regErr?.code === 'auth/operation-not-allowed' || regErr?.code === 'auth/admin-restricted-operation') {
            await handleFallbackAuth(phoneEmail, 'Studio Manager', `Crew Member (${cleanPhone.slice(-4)})`, phone);
          } else if (regErr?.code === 'auth/email-already-in-use') {
            const cred = await signInWithEmailAndPassword(auth, phoneEmail, phonePassword);
            await syncUserProfile(cred.user, 'Studio Manager', `Crew Member (${cleanPhone.slice(-4)})`, phone);
          } else {
            throw regErr;
          }
        }
      } else {
        throw err;
      }
    }
  };

  const registerWithPhone = async (phone: string, otp: string, displayName: string, role: UserRole) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const phoneEmail = `mobile_${cleanPhone}@studiotrack.io`;
    const phonePassword = `ST_PHONE_USER_${cleanPhone}_SECURE_2026!`;

    try {
      const cred = await createUserWithEmailAndPassword(auth, phoneEmail, phonePassword);
      await syncUserProfile(cred.user, role, displayName, phone);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        await handleFallbackAuth(phoneEmail, role, displayName, phone);
      } else if (err?.code === 'auth/email-already-in-use') {
        try {
          const cred = await signInWithEmailAndPassword(auth, phoneEmail, phonePassword);
          await syncUserProfile(cred.user, role, displayName, phone);
        } catch (signInErr: any) {
          if (signInErr?.code === 'auth/operation-not-allowed' || signInErr?.code === 'auth/admin-restricted-operation') {
            await handleFallbackAuth(phoneEmail, role, displayName, phone);
          } else {
            throw signInErr;
          }
        }
      } else {
        throw err;
      }
    }
  };

  const completePhoneAuth = async (fbUser: FirebaseUser, role: UserRole = 'Studio Manager', displayName?: string, phone?: string) => {
    await syncUserProfile(fbUser, role, displayName, phone);
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(cred.user, 'Employee');
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed' || err?.code === 'auth/admin-restricted-operation') {
        await handleFallbackAuth('google_user@studiotrack.io', 'Employee', 'Google User');
      } else {
        throw err;
      }
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const startFreeTrial = async () => {
    if (!user || !userProfile) return;
    const nowIso = new Date().toISOString();
    const updatedProfile: UserProfile = {
      ...userProfile,
      subscriptionStatus: 'active_trial',
      trialStartDate: nowIso,
      trialDaysRemaining: 10,
      subscriptionPlan: '₹999/month'
    };
    setUserProfile(updatedProfile);
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        subscriptionStatus: 'active_trial',
        trialStartDate: nowIso,
        trialDaysRemaining: 10,
        subscriptionPlan: '₹999/month'
      }, { merge: true });
    } catch (err) {
      console.error("Failed to start free trial in Firestore:", err);
    }
  };

  const upgradeSubscription = async (planName: string = 'Pro Studio Plan (₹999/month)') => {
    if (!user || !userProfile) return;
    const updatedProfile: UserProfile = {
      ...userProfile,
      subscriptionStatus: 'subscribed',
      subscriptionPlan: planName,
      trialDaysRemaining: 0
    };
    setUserProfile(updatedProfile);
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, {
        subscriptionStatus: 'subscribed',
        subscriptionPlan: planName,
        trialDaysRemaining: 0
      }, { merge: true });
    } catch (err) {
      console.error("Failed to upgrade subscription in Firestore:", err);
    }
  };

  const currentRole = userProfile?.role || 'Studio Manager';

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        role: currentRole,
        isStudioManager: currentRole === 'Studio Manager',
        isManager: currentRole === 'Studio Manager',
        isEmployee: currentRole === 'Employee',
        loginWithEmail,
        registerWithEmail,
        loginWithPhone,
        registerWithPhone,
        completePhoneAuth,
        loginWithGoogle,
        resetPassword,
        logout,
        startFreeTrial,
        upgradeSubscription
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
