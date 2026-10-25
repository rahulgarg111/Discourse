import { useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { castVote, toggleReaction } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatNumber, getScore, stripHtml, truncateText } from '../../utils/helpers';
import { REACTIONS } from '../../utils/constants';
import Avatar from '../common/Avatar';
import CommentSection from './CommentSection';

const PostCard = ({ post }) => {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const { id, title, content = '', reactions = {}, commentCount = 0, createdAt, tags = [] } = post;
  const authorName = post.author?.displayName || post.authorName || 'Anonymous';
  const myVote = post.voters?.[user.uid] || 0;
  const score = getScore(post);
  const preview = useMemo(() => truncateText(stripHtml(content), 220), [content]);
  const safeHtml = useMemo(() => (expanded ? DOMPurify.sanitize(content) : ''), [expanded, content]);

  const run = async (fn) => {
    if (pending) return;
    setPending(true);
    setError('');
    try { await fn(); } catch { setError('That did not go through. Please try again.'); }
    setPending(false);
  };

  const vote = (direction) => run(() => castVote(id, user.uid, myVote, direction));
  const react = (key) => {
    setShowPicker(false);
    run(() => toggleReaction(id, user.uid, key, (reactions[key] || []).includes(user.uid)));
  };

  const activeReactions = Object.entries(reactions).filter(([key, users]) => REACTIONS[key] && users?.length);

  return (
    <article className="post-card">
      <div className="vote-column">
        <button className={`vote-btn ${myVote === 1 ? 'up' : ''}`} onClick={() => vote('up')} disabled={pending} aria-label="Upvote" aria-pressed={myVote === 1}>▲</button>
        <span className={`vote-score ${score > 0 ? 'pos' : score < 0 ? 'neg' : ''}`}>{formatNumber(score)}</span>
        <button className={`vote-btn ${myVote === -1 ? 'down' : ''}`} onClick={() => vote('down')} disabled={pending} aria-label="Downvote" aria-pressed={myVote === -1}>▼</button>
      </div>

      <div className="post-main">
        <div className="post-meta">
          <Avatar name={authorName} size={26} />
          <strong>{authorName}</strong>
          <span className="muted small">· {formatDate(createdAt)}</span>
        </div>

        <h3 className="post-title" onClick={() => setExpanded((v) => !v)}>{title}</h3>

        {expanded ? (
          <div className="post-content rich-text" dangerouslySetInnerHTML={{ __html: safeHtml }} />
        ) : (
          preview && <p className="post-preview">{preview}</p>
        )}
        {stripHtml(content).length > 220 || /<img/i.test(content) ? (
          <button className="link-btn" onClick={() => setExpanded((v) => !v)}>{expanded ? 'Show less' : 'Read more'}</button>
        ) : null}

        {tags.length > 0 && (
          <div className="tag-row">{tags.slice(0, 4).map((t) => <span key={t} className="tag">#{t}</span>)}</div>
        )}

        <div className="post-actions">
          <button className={`action-btn ${showComments ? 'active' : ''}`} onClick={() => setShowComments((v) => !v)}>
            💬 {formatNumber(commentCount)} {commentCount === 1 ? 'comment' : 'comments'}
          </button>

          {activeReactions.map(([key, users]) => (
            <button key={key} className={`reaction-pill ${users.includes(user.uid) ? 'mine' : ''}`} onClick={() => react(key)} disabled={pending}>
              {REACTIONS[key]} {users.length}
            </button>
          ))}

          <div className="reaction-wrap">
            <button className="action-btn" onClick={() => setShowPicker((v) => !v)} aria-label="Add reaction">😊 React</button>
            {showPicker && (
              <div className="reaction-picker" onMouseLeave={() => setShowPicker(false)}>
                {Object.entries(REACTIONS).map(([key, emoji]) => (
                  <button key={key} onClick={() => react(key)} title={key.toLowerCase()} className={(reactions[key] || []).includes(user.uid) ? 'mine' : ''}>{emoji}</button>
                ))}
              </div>
            )}
          </div>
        </div>

        {error && <p className="field-error">{error}</p>}
        {showComments && <CommentSection postId={id} />}
      </div>
    </article>
  );
};

export default PostCard;
