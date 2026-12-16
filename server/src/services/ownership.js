import createError from 'http-errors';

// A record belongs to the requester if they are an admin, the signed-in
// customer who created it, or a guest who supplies the matching reference
// code and email. Everyone else gets the same 404 so ids cannot be probed.
export function assertCanAccess(req, record, proof = {}) {
  if (req.user?.role === 'admin') return 'admin';
  if (req.user && record.customer && String(record.customer) === String(req.user._id)) return 'customer';
  const email = record.contact?.email ?? record.contactEmail;
  if (!record.customer && proof.ref && proof.email
      && proof.ref === record.referenceCode && proof.email === email) return 'guest';
  throw createError(404, 'We could not find that request');
}
