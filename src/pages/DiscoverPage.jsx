import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { fetchCommunities, toggleMembership } from '../store/communitySlice';
import { useAuth } from '../hooks/useAuth';
import { CATEGORIES, CATEGORY_ICONS } from '../utils/constants';
import CommunityCard from '../components/community/CommunityCard';
import CreateCommunityModal from '../components/community/CreateCommunityModal';

const DiscoverPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, userData, displayName } = useAuth();
  const { communities, isLoading, loaded, offline } = useSelector((s) => s.community);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [tab, setTab] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { if (!loaded) dispatch(fetchCommunities()); }, [dispatch, loaded]);

  const joined = useMemo(() => new Set(userData?.joinedCommunities || []), [userData]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return communities
      .filter((c) => tab === 'all' || joined.has(c.id))
      .filter((c) => !category || c.category === category)
      .filter((c) => !q || [c.name, c.description, ...(c.tags || [])].join(' ').toLowerCase().includes(q))
      // Starter communities first, then the most popular user-created ones
      .sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured) || (b.memberCount || 0) - (a.memberCount || 0));
  }, [communities, search, category, tab, joined]);

  const onToggleJoin = async (community, join) => {
    setBusyId(community.id);
    await dispatch(toggleMembership({ uid: user.uid, community, join }));
    setBusyId(null);
  };

  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Welcome back, {displayName} 👋</p>
          <h1>Find your people.</h1>
          <p className="hero-sub">Explore communities, join the ones you love and start conversations that matter.</p>
        </div>
        <button className="btn btn-light" onClick={() => setShowCreate(true)}>＋ Start a community</button>
      </section>

      {offline && <div className="alert alert-warning">Couldn't reach the server, so only the starter communities are shown.</div>}

      <div className="toolbar">
        <div className="search-box">
          <span aria-hidden="true">🔍</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search communities, topics or tags" aria-label="Search communities" />
        </div>
        <div className="segmented">
          <button className={tab === 'all' ? 'active' : ''} onClick={() => setTab('all')}>All</button>
          <button className={tab === 'joined' ? 'active' : ''} onClick={() => setTab('joined')}>Joined ({joined.size})</button>
        </div>
      </div>

      <div className="chip-row">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All topics</button>
        {CATEGORIES.map((c) => (
          <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(category === c ? '' : c)}>
            {CATEGORY_ICONS[c]} {c}
          </button>
        ))}
      </div>

      {isLoading && !loaded ? (
        <div className="grid-cards">{[1, 2, 3].map((i) => <div key={i} className="skeleton-card" />)}</div>
      ) : visible.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔭</div>
          <h3>{tab === 'joined' ? "You haven't joined any communities yet" : 'No communities match your search'}</h3>
          <p className="muted">{tab === 'joined' ? 'Browse all communities and join a few to see them here.' : 'Try a different keyword, or start the community yourself.'}</p>
          <button className="btn btn-primary" onClick={() => (tab === 'joined' ? setTab('all') : setShowCreate(true))}>
            {tab === 'joined' ? 'Browse communities' : 'Start a community'}
          </button>
        </div>
      ) : (
        <div className="grid-cards">
          {visible.map((c) => (
            <CommunityCard
              key={c.id}
              community={c}
              joined={joined.has(c.id)}
              busy={busyId === c.id}
              onOpen={(community) => navigate(`/c/${community.id}`)}
              onToggleJoin={onToggleJoin}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {showCreate && (
          <CreateCommunityModal
            onClose={() => setShowCreate(false)}
            onCreated={(c) => { setShowCreate(false); navigate(`/c/${c.id}`); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DiscoverPage;
