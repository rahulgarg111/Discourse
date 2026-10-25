import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../services/firebase';
import { createUser } from '../services/api';
import { toggleMembership } from './communitySlice';

const FRIENDLY_ERRORS = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-login-credentials': 'Wrong email or password.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/email-already-in-use': 'An account with this email already exists. Try signing in.',
  'auth/weak-password': 'Password should be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
  'auth/network-request-failed': "Couldn't reach the server. Check your connection.",
};

const friendly = (error) => FRIENDLY_ERRORS[error.code] || error.message || 'Something went wrong';

/** Redux state must stay serializable, so keep only the fields we use from the Firebase user. */
export const toPlainUser = (user) =>
  user ? { uid: user.uid, email: user.email, displayName: user.displayName || '' } : null;

export const loginUser = createAsyncThunk('auth/loginUser', async ({ email, password }, { rejectWithValue }) => {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return toPlainUser(user);
  } catch (error) {
    return rejectWithValue(friendly(error));
  }
});

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ email, password, displayName }, { rejectWithValue }) => {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName });
      const profile = { displayName, email, bio: '', interests: [], joinedCommunities: [] };
      await createUser(user.uid, profile);
      return { user: { ...toPlainUser(user), displayName }, profile: { id: user.uid, ...profile } };
    } catch (error) {
      return rejectWithValue(friendly(error));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await signOut(auth);
});

const initialState = {
  user: null,
  userData: null,
  isLoading: false,
  authReady: false, // false until Firebase reports the first auth state
  error: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
      state.authReady = true;
      if (!action.payload) state.userData = null;
    },
    setUserData: (state, action) => {
      state.userData = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(registerUser.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.userData = action.payload.profile;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.userData = null;
        state.isAuthenticated = false;
      })
      // Keep the user's joined list in sync after join/leave
      .addCase(toggleMembership.fulfilled, (state, action) => {
        const { communityId, join } = action.payload;
        const joined = new Set(state.userData?.joinedCommunities || []);
        if (join) joined.add(communityId); else joined.delete(communityId);
        state.userData = { ...(state.userData || {}), joinedCommunities: [...joined] };
      });
  },
});

export const { setAuthUser, setUserData, clearError } = authSlice.actions;
export default authSlice.reducer;
