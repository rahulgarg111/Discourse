import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { createNewCommunity } from '../../store/communitySlice';
import { useAuth } from '../../hooks/useAuth';
import { CATEGORIES } from '../../utils/constants';
import { validateCommunityName, validateCommunityDescription } from '../../utils/validators';

const CreateCommunityModal = ({ onClose, onCreated }) => {
  const dispatch = useDispatch();
  const { user, displayName } = useAuth();
  const [form, setForm] = useState({ name: '', description: '', category: CATEGORIES[0], tags: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '', submit: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const next = { name: validateCommunityName(form.name.trim()), description: validateCommunityDescription(form.description.trim()) };
    if (next.name || next.description) { setErrors(next); return; }
    setSaving(true);
    try {
      const created = await dispatch(createNewCommunity({
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        tags: form.tags.split(',').map((t) => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 6),
        createdBy: user.uid,
        createdByName: displayName,
        admins: [user.uid],
      })).unwrap();
      onCreated(created);
    } catch (error) {
      setErrors({ submit: `Could not create the community. ${error || ''}` });
      setSaving(false);
    }
  };

  return (
    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <motion.form className="modal" onSubmit={onSubmit} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}>
        <div className="modal-header">
          <h2>Start a community</h2>
          <button type="button" className="icon-btn" onClick={onClose} disabled={saving} aria-label="Close">✕</button>
        </div>
        {errors.submit && <div className="alert alert-error">{errors.submit}</div>}
        <label className="field">
          <span>Name</span>
          <input name="name" value={form.name} onChange={onChange} placeholder="e.g. Indie Game Devs" maxLength={60} className={errors.name ? 'has-error' : ''} />
          {errors.name && <small className="field-error">{errors.name}</small>}
        </label>
        <label className="field">
          <span>Description</span>
          <textarea name="description" value={form.description} onChange={onChange} rows={3} maxLength={500} placeholder="What is this community about?" className={errors.description ? 'has-error' : ''} />
          {errors.description && <small className="field-error">{errors.description}</small>}
        </label>
        <div className="grid-2">
          <label className="field">
            <span>Category</span>
            <select name="category" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Tags <em className="muted">(comma separated)</em></span>
            <input name="tags" value={form.tags} onChange={onChange} placeholder="gamedev, unity, pixelart" />
          </label>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create community'}</button>
        </div>
      </motion.form>
    </motion.div>
  );
};

export default CreateCommunityModal;
