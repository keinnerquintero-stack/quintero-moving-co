import createError from 'http-errors';
import { User } from '../models/user.js';

export async function registerCustomer({ name, email, phone, password }) {
  if (await User.exists({ email })) throw createError(409, 'An account with that email already exists');
  // Role is always assigned server-side; customers can never register as admin.
  const user = new User({ name, email, phone, role: 'customer' });
  await user.setPassword(password);
  await user.save();
  return user;
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message whether the email or the password is wrong.
  if (!user || !(await user.checkPassword(password))) throw createError(401, 'Email or password is incorrect');
  return user;
}
