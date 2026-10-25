import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { createPost, uploadFile } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { stripHtml } from '../../utils/helpers';
import { validatePostTitle, validatePostContent } from '../../utils/validators';

const PostEditor = ({ community, onClose, onCreated }) => {
  const { user, displayName } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const quillRef = useRef(null);

  // Upload images to Storage instead of embedding base64 (Firestore docs are capped at 1 MB)
  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ header: [2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['blockquote', 'code-block', 'link', 'image'],
        ['clean'],
      ],
      handlers: {
        image: () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) { setErrors((e) => ({ ...e, submit: 'Images must be under 5 MB.' })); return; }
            setUploading(true);
            try {
              const url = await uploadFile(file, `posts/images/${Date.now()}_${file.name}`);
              const quill = quillRef.current.getEditor();
              const range = quill.getSelection(true);
              quill.insertEmbed(range ? range.index : quill.getLength(), 'image', url);
            } catch {
              setErrors((e) => ({ ...e, submit: 'Image upload failed. You can still post text.' }));
            } finally {
              setUploading(false);
            }
          };
          input.click();
        },
      },
    },
  }), []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const text = stripHtml(content);
    const next = {
      title: validatePostTitle(title.trim()),
      content: validatePostContent(text || (/<img/i.test(content) ? 'image' : '')),
    };
    if (next.title || next.content) { setErrors(next); return; }
    setSaving(true);
    try {
      await createPost({
        title: title.trim(),
        content,
        type: 'text',
        communityId: community.id,
        communityName: community.name,
        tags: tags.split(',').map((t) => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean).slice(0, 5),
        userId: user.uid,
        author: { uid: user.uid, displayName },
        authorName: displayName,
      });
      onCreated?.();
    } catch {
      setErrors({ submit: 'Could not publish your post. Please try again.' });
      setSaving(false);
    }
  };

  return (
    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <motion.form className="modal modal-lg" onSubmit={onSubmit} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}>
        <div className="modal-header">
          <div>
            <p className="eyebrow eyebrow-dark">Posting in {community.name}</p>
            <h2>Create a post</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} disabled={saving} aria-label="Close">✕</button>
        </div>

        {errors.submit && <div className="alert alert-error">{errors.submit}</div>}

        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(e) => { setTitle(e.target.value); setErrors((er) => ({ ...er, title: '' })); }} placeholder="What's your post about?" maxLength={200} className={errors.title ? 'has-error' : ''} />
          {errors.title && <small className="field-error">{errors.title}</small>}
        </label>

        <div className="field">
          <span>Content</span>
          <div className={`quill-wrapper ${errors.content ? 'has-error' : ''}`}>
            <ReactQuill ref={quillRef} theme="snow" value={content} onChange={(v) => { setContent(v); setErrors((er) => ({ ...er, content: '' })); }} modules={modules} placeholder="Share your thoughts, questions or a link…" readOnly={saving} />
            {uploading && <div className="upload-overlay">Uploading image…</div>}
          </div>
          {errors.content && <small className="field-error">{errors.content}</small>}
        </div>

        <label className="field">
          <span>Tags <em className="muted">(optional, comma separated)</em></span>
          <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="react, hooks, performance" />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving || uploading}>{saving ? 'Publishing…' : 'Publish post'}</button>
        </div>
      </motion.form>
    </motion.div>
  );
};

export default PostEditor;
