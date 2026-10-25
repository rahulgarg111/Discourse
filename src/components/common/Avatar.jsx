import { colorFor, initials } from '../../utils/helpers';

const Avatar = ({ name = '', size = 36, emoji }) => (
  <span
    className="avatar"
    style={{ width: size, height: size, fontSize: size * (emoji ? 0.5 : 0.38), background: emoji ? 'var(--surface-2)' : colorFor(name) }}
    aria-hidden="true"
  >
    {emoji || initials(name)}
  </span>
);

export default Avatar;
