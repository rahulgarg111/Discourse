import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getCommunities, createCommunity, setMembership } from '../services/api';
import { DEFAULT_COMMUNITIES } from '../utils/constants';
import { toMillis } from '../utils/helpers';

/** Firestore data can contain Timestamps; store plain millis so Redux stays serializable. */
const normalize = (c) => ({ ...c, createdAt: toMillis(c.createdAt) || null });

/** Starter communities + everything created in Firestore (Firestore values win for the same id). */
const mergeCommunities = (remote) => {
  const byId = new Map(remote.map((c) => [c.id, normalize(c)]));
  const starters = DEFAULT_COMMUNITIES.map((c) => ({ ...c, ...(byId.get(c.id) || {}), isFeatured: true }));
  const starterIds = new Set(DEFAULT_COMMUNITIES.map((c) => c.id));
  const custom = remote.filter((c) => !starterIds.has(c.id) && c.name).map(normalize);
  return [...starters, ...custom];
};

export const fetchCommunities = createAsyncThunk('community/fetchCommunities', async () => {
  try {
    return { communities: mergeCommunities(await getCommunities()), offline: false };
  } catch (error) {
    console.error('Could not load communities:', error);
    return { communities: mergeCommunities([]), offline: true };
  }
});

export const createNewCommunity = createAsyncThunk(
  'community/createNewCommunity',
  async (communityData, { rejectWithValue }) => {
    try {
      const id = await createCommunity(communityData);
      await setMembership(communityData.createdBy, { id, ...communityData }, true).catch(() => {});
      return { id, ...communityData, memberCount: 1, postCount: 0, createdAt: Date.now() };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const toggleMembership = createAsyncThunk(
  'community/toggleMembership',
  async ({ uid, community, join }, { rejectWithValue }) => {
    try {
      await setMembership(uid, community, join);
      return { communityId: community.id, join };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  communities: DEFAULT_COMMUNITIES,
  isLoading: false,
  loaded: false,
  offline: false,
  error: null,
};

const communitySlice = createSlice({
  name: 'community',
  initialState,
  reducers: {
    bumpPostCount: (state, action) => {
      const c = state.communities.find((x) => x.id === action.payload);
      if (c) c.postCount = (c.postCount || 0) + 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommunities.pending, (state) => { state.isLoading = true; })
      .addCase(fetchCommunities.fulfilled, (state, action) => {
        state.isLoading = false;
        state.loaded = true;
        state.communities = action.payload.communities;
        state.offline = action.payload.offline;
      })
      .addCase(createNewCommunity.fulfilled, (state, action) => {
        state.communities.push(action.payload);
      })
      .addCase(toggleMembership.fulfilled, (state, action) => {
        const c = state.communities.find((x) => x.id === action.payload.communityId);
        if (c) c.memberCount = Math.max(0, (c.memberCount || 0) + (action.payload.join ? 1 : -1));
      });
  },
});

export const { bumpPostCount } = communitySlice.actions;
export default communitySlice.reducer;
