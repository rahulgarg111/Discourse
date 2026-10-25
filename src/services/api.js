import {
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  deleteField,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import { toMillis } from '../utils/helpers';

const withId = (snap) => ({ id: snap.id, ...snap.data() });

/* ----------------------------- Users ----------------------------- */

/** Profiles are stored under the auth uid so they can be looked up again. */
export const createUser = async (uid, userData) => {
  await setDoc(doc(db, 'users', uid), { ...userData, createdAt: serverTimestamp() }, { merge: true });
};

export const getUser = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? withId(snap) : null;
};

export const updateUser = (uid, data) => setDoc(doc(db, 'users', uid), data, { merge: true });

/* -------------------------- Communities -------------------------- */

export const getCommunities = async () => {
  const snapshot = await getDocs(collection(db, 'communities'));
  return snapshot.docs.map(withId).sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
};

export const getCommunity = async (communityId) => {
  const snap = await getDoc(doc(db, 'communities', communityId));
  return snap.exists() ? withId(snap) : null;
};

export const createCommunity = async (communityData) => {
  const docRef = await addDoc(collection(db, 'communities'), {
    ...communityData,
    memberCount: 1,
    postCount: 0,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Join / leave. Uses merge so starter communities get a Firestore doc the first time
 * someone joins them.
 */
export const setMembership = async (uid, community, join) => {
  await setDoc(
    doc(db, 'communities', community.id),
    {
      name: community.name,
      description: community.description,
      category: community.category,
      tags: community.tags || [],
      memberCount: increment(join ? 1 : -1),
    },
    { merge: true }
  );
  await updateUser(uid, { joinedCommunities: join ? arrayUnion(community.id) : arrayRemove(community.id) });
};

/* ----------------------------- Posts ----------------------------- */

export const createPost = async (postData) => {
  const docRef = await addDoc(collection(db, 'posts'), {
    ...postData,
    voters: {},
    reactions: {},
    commentCount: 0,
    createdAt: serverTimestamp(),
  });
  // Keep a post counter on the community (merge so starter communities work too)
  await setDoc(doc(db, 'communities', postData.communityId), { postCount: increment(1) }, { merge: true }).catch(() => {});
  return docRef.id;
};

/** Live posts for one community. Sorted client-side, so no composite index is needed. */
export const subscribeToPosts = (communityId, onData, onError) =>
  onSnapshot(
    query(collection(db, 'posts'), where('communityId', '==', communityId)),
    (snapshot) => onData(snapshot.docs.map(withId)),
    onError
  );

/** One vote per user: clicking the same arrow again removes the vote. */
export const castVote = (postId, uid, currentVote, direction) => {
  const value = direction === 'up' ? 1 : -1;
  return updateDoc(doc(db, 'posts', postId), {
    [`voters.${uid}`]: currentVote === value ? deleteField() : value,
  });
};

export const toggleReaction = (postId, uid, reaction, hasReacted) =>
  updateDoc(doc(db, 'posts', postId), {
    [`reactions.${reaction}`]: hasReacted ? arrayRemove(uid) : arrayUnion(uid),
  });

/* ---------------------------- Comments --------------------------- */

export const subscribeToComments = (postId, onData, onError) =>
  onSnapshot(
    query(collection(db, 'comments'), where('postId', '==', postId)),
    (snapshot) => onData(snapshot.docs.map(withId).sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt))),
    onError
  );

export const createComment = async ({ postId, text, author }) => {
  await addDoc(collection(db, 'comments'), {
    postId,
    text,
    userId: author.uid,
    authorName: author.displayName,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'posts', postId), { commentCount: increment(1) });
};

/* ----------------------------- Files ----------------------------- */

export const uploadFile = async (file, path) => {
  const snapshot = await uploadBytes(ref(storage, path), file);
  return getDownloadURL(snapshot.ref);
};
