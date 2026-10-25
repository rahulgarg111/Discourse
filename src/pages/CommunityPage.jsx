import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { fetchCommunities, toggleMembership } from '../store/communitySlice';
import { useAuth } from '../hooks/useAuth';
import { CATEGORY_ICONS } from '../utils/constants';
import { colorFor, formatNumber } from '../utils/helpers';
import FeedContainer from '../components/feed/FeedContainer';

const CommunityPage = () => {
  const { communityId } = useParams();
  const dispatch = useDispatch();
  const { user, userData } = useAuth();
  const { communities, loaded } = useSelector((s) => s.community);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (!loaded) dispatch(fetchCommunities()); }, [dispatch, loaded]);

  const community = communities.find((c) => c.id === communityId);
  const joined = (userData?.joinedCommunities || []).includes(communityId);

  if (!community) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-icon">{loaded ? '🤷' : '⏳'}</div>
          <h3>{loaded ? 'Community not found' : 'Loading community…'}</h3>
          {loaded && <Link className="btn btn-primary" to="/communities">Back to communities</Link>}
        </div>
      </div>
    );
  }

  const onToggle = async () => {
    setBusy(true);
    await dispatch(toggleMembership({ uid: user.uid, community, join: !joined }));
    setBusy(false);
  };

  return (
    <div className="page page-narrow">
      <Link to="/communities" className="back-link">← All communities</Link>
      <section className="community-hero" style={{ '--accent': colorFor(community.name) }}>
        <span className="community-icon community-icon-lg">{CATEGORY_ICONS[community.category] || community.name.charAt(0)}</span>
        <div className="community-hero-text">
          <h1>{community.name}</h1>
          <p>{community.description}</p>
          <div className="tag-row">
            <span className="tag tag-strong">{community.category}</span>
            {(community.tags || []).map((t) => <span key={t} className="tag">#{t}</span>)}
          </div>
          <p className="muted small">
            👥 {formatNumber(community.memberCount || 0)} member{community.memberCount === 1 ? '' : 's'} · 📝 {formatNumber(community.postCount || 0)} post{community.postCount === 1 ? '' : 's'}
          </p>
        </div>
        <button className={`btn ${joined ? 'btn-outline' : 'btn-primary'}`} onClick={onToggle} disabled={busy}>
          {joined ? 'Joined ✓' : 'Join community'}
        </button>
      </section>

      <FeedContainer community={community} />
    </div>
  );
};

export default CommunityPage;
