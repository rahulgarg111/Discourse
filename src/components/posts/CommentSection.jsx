import { useEffect, useState } from 'react';
import { subscribeToComments, createComment } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/helpers';
import { validateComment } from '../../utils/validators';
import Avatar from '../common/Avatar';

const CommentSection = ({ postId }) => {
  const { user, displayName } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToComments(
      postId,
      (list) => { setComments(list); setLoading(false); },
      () => { setError('Could not load comments.'); setLoading(false); }
    );
    return unsubscribe;
  }, [postId]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validateComment(text);
    if (problem) { setError(problem); return; }
    setPosting(true);
    try {
      await createComment({ postId, text: text.trim(), author: { uid: user.uid, displayName } });
      setText('');
      setError('');
    } catch {
      setError('Could not post your comment. Please try again.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="comments" onClick={(e) => e.stopPropagation()}>
      {loading && <p className="muted small">Loading comments…</p>}
      {!loading && comments.length === 0 && <p className="muted small">No comments yet. Start the discussion!</p>}
      {comments.map((c) => (
        <div key={c.id} className="comment">
          <Avatar name={c.authorName} size={28} />
          <div className="comment-body">
            <div className="comment-meta"><strong>{c.authorName || 'Member'}</strong><span className="muted small">{formatDate(c.createdAt)}</span></div>
            <p>{c.text}</p>
          </div>
        </div>
      ))}
      <form className="comment-form" onSubmit={onSubmit}>
        <Avatar name={displayName} size={28} />
        <input value={text} onChange={(e) => { setText(e.target.value); setError(''); }} placeholder="Write a comment…" maxLength={2000} aria-label="Write a comment" />
        <button className="btn btn-primary btn-sm" disabled={posting || !text.trim()}>{posting ? '…' : 'Reply'}</button>
      </form>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
};

export default CommentSection;
