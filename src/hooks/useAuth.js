import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { setAuthUser, setUserData, toPlainUser } from '../store/authSlice';
import { createUser, getUser } from '../services/api';

/** Subscribes to Firebase auth once (call it in App only). */
export const useAuthListener = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      dispatch(setAuthUser(toPlainUser(firebaseUser)));
      if (!firebaseUser) return;
      try {
        let profile = await getUser(firebaseUser.uid);
        if (!profile) {
          // Older accounts saved their profile under a random id; create one under the uid
          const fresh = {
            displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            email: firebaseUser.email,
            bio: '',
            interests: [],
            joinedCommunities: [],
          };
          await createUser(firebaseUser.uid, fresh);
          profile = { id: firebaseUser.uid, ...fresh };
        }
        const { createdAt: _createdAt, ...serializable } = profile; // Timestamps are not serializable
        dispatch(setUserData(serializable));
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    });
    return unsubscribe;
  }, [dispatch]);
};

export const useAuth = () => {
  const { user, userData, isLoading, error, isAuthenticated, authReady } = useSelector((state) => state.auth);
  const displayName = userData?.displayName || user?.displayName || user?.email?.split('@')[0] || 'there';
  return { user, userData, isLoading, error, isAuthenticated, authReady, displayName };
};
