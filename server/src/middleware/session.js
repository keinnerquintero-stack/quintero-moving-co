import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';

export const cookieName = 'movers.sid';

export function sessionMiddleware(config) {
  return session({
    name: cookieName,
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: 'sessions',
      ttl: 60 * 60 * 8
    }),
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 8
    }
  });
}
