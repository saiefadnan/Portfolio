import './Badge.css';

/**
 * Status badge for project cards and hero section.
 *
 * @param {'live'|'archived'|'development'|'open-source'|'available'|'web'|'mobile'|'ai'|'embedded'|'game'} variant
 */
const Badge = ({ variant, children, className = '' }) => {
  return (
    <span className={`badge badge--${variant} ${className}`} aria-label={children}>
      {variant === 'live' && <span className="badge__dot" aria-hidden="true" />}
      {variant === 'available' && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
};

export default Badge;
