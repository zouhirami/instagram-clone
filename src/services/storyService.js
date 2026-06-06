import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs, where, doc, setDoc, getDoc, updateDoc, increment, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export const createStory = async (data) => {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // +24h
  
  await addDoc(collection(db, 'stories'), {
    ...data,
    viewersCount: 0,
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(expiresAt)
  });
};

export const getActiveStoriesGroupedByUser = async (currentUserId) => {
  const now = Timestamp.now();
  const q = query(
    collection(db, 'stories'),
    where('expiresAt', '>', now),
    orderBy('expiresAt', 'desc'),
    limit(100)
  );
  const snap = await getDocs(q);
  const storiesMap = new Map();
  
  snap.docs.forEach(docSnap => {
    const story = { id: docSnap.id, ...docSnap.data() };
    if (!storiesMap.has(story.authorId)) {
      storiesMap.set(story.authorId, {
        authorId: story.authorId,
        authorUsername: story.authorUsername,
        authorAvatarUrl: story.authorAvatarUrl,
        stories: [],
        allViewed: true // We'll set this correctly below if we fetched viewed status
      });
    }
    storiesMap.get(story.authorId).stories.push(story);
  });
  
  const result = Array.from(storiesMap.values());
  
  // Calculate viewed status
  for (const group of result) {
    let allViewed = true;
    for (const story of group.stories) {
      const viewed = await hasViewedStory(story.id, currentUserId);
      if (!viewed) {
        allViewed = false;
        break; // Optimization: if one is not viewed, the whole group is not fully viewed.
      }
    }
    group.allViewed = allViewed;
  }
  
  const myIndex = result.findIndex(g => g.authorId === currentUserId);
  if (myIndex > 0) {
    const [me] = result.splice(myIndex, 1);
    result.unshift(me);
  }
  return result;
};

export const markStoryAsViewed = async (storyId, userId) => {
  await setDoc(doc(db, 'stories', storyId, 'viewers', userId), {
    userId, viewedAt: serverTimestamp()
  }, { merge: true });
  await updateDoc(doc(db, 'stories', storyId), { viewersCount: increment(1) });
};

export const hasViewedStory = async (storyId, userId) => {
  const docSnap = await getDoc(doc(db, 'stories', storyId, 'viewers', userId));
  return docSnap.exists();
};

export const getStoryViewers = async (storyId) => {
  const snap = await getDocs(collection(db, 'stories', storyId, 'viewers'));
  return snap.docs.map(doc => doc.data());
};
