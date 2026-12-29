import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';
import { User } from '../users/user.model.js';
import { ApiError } from '../../utils/ApiError.js';

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return User.create({ name, email, passwordHash }); // duplicate email -> 11000 -> 409 via error handler
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new ApiError(401, 'Invalid email or password');
  return user;
}

const google = new OAuth2Client();

export async function loginWithGoogle({ credential }) {
  if (!env.GOOGLE_CLIENT_ID) throw new ApiError(404, 'Google sign-in is not set up');
  let profile;
  try {
    // checks Google's signature, the expiry and that the token was issued for this site
    profile = (await google.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID })).getPayload();
  } catch {
    throw new ApiError(401, 'Google sign-in failed, please try again');
  }
  if (!profile.email_verified) throw new ApiError(401, 'Your Google email is not verified');

  const existing = await User.findOne({ $or: [{ googleId: profile.sub }, { email: profile.email.toLowerCase() }] });
  if (existing) {
    // Password accounts never proved they own their email, so they are not merged with Google ones:
    // otherwise someone could register your address first and wait for you to sign in to it.
    if (existing.googleId !== profile.sub) throw new ApiError(409, 'This email already has an account. Log in with your password.');
    return existing;
  }
  return User.create({
    name: (profile.name || profile.email.split('@')[0]).slice(0, 60),
    email: profile.email,
    googleId: profile.sub,
    passwordHash: await bcrypt.hash(randomBytes(32).toString('hex'), 12), // no password login
  });
}
