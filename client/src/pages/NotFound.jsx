import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="wrap page narrow">
      <h1>This page is not on the truck</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <Link className="btn btn-primary" to="/">Go to the home page</Link>
    </div>
  )
}
