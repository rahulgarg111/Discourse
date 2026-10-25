import { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { subscribeToPosts } from '../../services/api';
import { bumpPostCount } from '../../store/communitySlice';
import { useAuth } from '../../hooks/useAuth';
import { FEED_ALGORITHMS } from '../../utils/constants';
import { sortPostsByAlgorithm, toMillis } from '../../utils/helpers';
import Avatar from '../common/Avatar';
import PostCard from '../posts/PostCard';
import PostEditor from '../posts/PostEditor';

const SORTS = [
  [FEED_ALGORITHMS.CHRONOLOGICAL, '🕒 Latest'],
  [FEED_ALGORITHMS.HOT, '🔥 Hot'],
  [FEED_ALGORITHMS.BEST, '⭐ Top'],
  [FEED_ALGORITHMS.CONTROVERSIAL, '💬 Debated'],
];

const FeedContainer = ({ community }) => {
  const dispatch = useDispatch();
  const { displayName } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState(FEED_ALGORITHMS.CHRONOLOGICAL);
  const [showEditor, setShowEditor] = useState(false);

  // Live updates: new posts, votes, reactions and comment counts appear instantly
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToPosts(
      community.id,
      (list) => { setPosts(list); setLoading(false); setError(''); },
      (err) => { console.error(err); setError('Could not load posts right now.'); setLoading(false); }
    );
    return unsubscribe;
  }, [community.id]);

  const sorted = useMemo(() => sortPostsByAlgorithm(posts, sort), [posts, sort]);
  const newToday = posts.filter((p) => Date.now() - toMillis(p.createdAt) < 86400000).length;

  return (
    <section className="feed">
      <button className="composer" onClick={() => setShowEditor(true)}>
        <Avatar name={displayName} size={36} />
        <span>Share something with {community.name}…</span>
        <span className="btn btn-primary btn-sm">Post</span>
      </button>

      <div className="feed-toolbar">
        <div className="segmented segmented-sm">
          {SORTS.map(([value, label]) => (
            <button key={value} className={sort === value ? 'active' : ''} onClick={() => setSort(value)}>{label}</button>
          ))}
        </div>
        <span className="muted small">{posts.length} post{posts.length === 1 ? '' : 's'}{newToday ? ` · ${newToday} today` : ''}</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        [1, 2].map((i) => <div key={i} className="skeleton-card" />)
      ) : sorted.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No posts yet</h3>
          <p className="muted">Be the first to start a conversation in {community.name}.</p>
          <button className="btn btn-primary" onClick={() => setShowEditor(true)}>Write the first post</button>
        </div>
      ) : (
        <div className="post-list">
          <AnimatePresence initial={false}>
            {sorted.map((post) => (
              <motion.div key={post.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <PostCard post={post} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showEditor && (
          <PostEditor
            community={community}
            onClose={() => setShowEditor(false)}
            onCreated={() => { setShowEditor(false); dispatch(bumpPostCount(community.id)); }}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default FeedContainer;
