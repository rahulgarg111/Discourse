import { motion } from 'framer-motion';
import { formatNumber, colorFor } from '../../utils/helpers';
import { CATEGORY_ICONS } from '../../utils/constants';

const CommunityCard = ({ community, joined, onOpen, onToggleJoin, busy }) => {
  const { name, description, category, memberCount = 0, postCount = 0, tags = [] } = community;

  return (
    <motion.article
      className="community-card"
      onClick={() => onOpen(community)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
    >
      <div className="community-card-top">
        <span className="community-icon" style={{ background: `${colorFor(name)}1f`, color: colorFor(name) }}>
          {CATEGORY_ICONS[category] || name.charAt(0).toUpperCase()}
        </span>
        <div className="community-card-title">
          <h3>{name}</h3>
          <span className="muted small">{category}</span>
        </div>
      </div>

      <p className="community-description">{description}</p>

      {tags.length > 0 && (
        <div className="tag-row">
          {tags.slice(0, 3).map((tag) => <span key={tag} className="tag">#{tag}</span>)}
        </div>
      )}

      <div className="community-card-footer">
        <span className="muted small">
          👥 {formatNumber(memberCount)} member{memberCount === 1 ? '' : 's'} · 📝 {formatNumber(postCount)} post{postCount === 1 ? '' : 's'}
        </span>
        <button
          className={`btn btn-sm ${joined ? 'btn-outline' : 'btn-primary'}`}
          onClick={(e) => { e.stopPropagation(); onToggleJoin(community, !joined); }}
          disabled={busy}
        >
          {joined ? 'Joined ✓' : 'Join'}
        </button>
      </div>
    </motion.article>
  );
};

export default CommunityCard;
