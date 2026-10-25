import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { loginUser, registerUser, clearError } from '../store/authSlice';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validatePassword, validateDisplayName } from '../utils/validators';

const FEATURES = [
  ['🧭', 'Discover niche communities', 'From AI builders to digital artists, find people who care about what you care about.'],
  ['⚡', 'Real-time discussions', 'Posts, votes, reactions and comments update live for everyone.'],
  ['✍️', 'Rich posts', 'Write with formatting, code blocks, links and images.'],
];

const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const { isLoading, error } = useAuth();
  const isSignup = mode === 'signup';

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: '' }));
    if (error) dispatch(clearError());
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    dispatch(clearError());
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const next = {
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      ...(isSignup && {
        displayName: validateDisplayName(form.displayName),
        confirmPassword: form.password !== form.confirmPassword ? 'Passwords do not match' : null,
      }),
    };
    if (Object.values(next).some(Boolean)) {
      setErrors(next);
      return;
    }
    if (isSignup) {
      dispatch(registerUser({ email: form.email, password: form.password, displayName: form.displayName.trim() }));
    } else {
      dispatch(loginUser({ email: form.email, password: form.password }));
    }
  };

  const field = (name, label, type = 'text', placeholder = '', autoComplete) => (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={errors[name] ? 'has-error' : ''}
        disabled={isLoading}
      />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand brand-light">
          <span className="brand-mark">D</span>
          <span>Discourse</span>
        </div>
        <div>
          <h1>Where niche communities come alive.</h1>
          <p>Join conversations with people who share your interests, or start a community of your own.</p>
        </div>
        <ul className="auth-features">
          {FEATURES.map(([icon, title, text]) => (
            <li key={title}>
              <span className="auth-feature-icon">{icon}</span>
              <div><strong>{title}</strong><p>{text}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section className="auth-panel">
        <form className="auth-card" onSubmit={onSubmit} noValidate>
          <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">{isSignup ? 'It only takes a minute.' : 'Sign in to continue the conversation.'}</p>

          <div className="segmented">
            <button type="button" className={!isSignup ? 'active' : ''} onClick={() => switchMode('login')}>Sign in</button>
            <button type="button" className={isSignup ? 'active' : ''} onClick={() => switchMode('signup')}>Sign up</button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {isSignup && field('displayName', 'Display name', 'text', 'How others will see you', 'nickname')}
          {field('email', 'Email', 'email', 'you@example.com', 'email')}
          {field('password', 'Password', 'password', isSignup ? 'At least 6 characters' : 'Your password', isSignup ? 'new-password' : 'current-password')}
          {isSignup && field('confirmPassword', 'Confirm password', 'password', 'Repeat your password', 'new-password')}

          <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
            {isLoading ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AuthPage;
