// Quintero Moving Co. logo. The white version is for dark backgrounds.
export default function Logo({ small = false, onDark = false }) {
  return (
    <img className={small ? 'logo logo-small' : 'logo'} src={onDark ? '/brand/logo-white.png' : '/brand/logo.png'}
      alt="Quintero Moving Co." width="900" height="228" />
  )
}
