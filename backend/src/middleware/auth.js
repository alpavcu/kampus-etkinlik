import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

function unauthorized(res, message = 'Unauthorized') {
  return res.status(401).json({
    error: {
      message
    }
  });
}

export function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string') {
      return unauthorized(res);
    }

    const match = /^Bearer (\S+)$/.exec(authHeader);
    if (!match) {
      return unauthorized(res);
    }

    const token = match[1];
    const secret = process.env.JWT_SECRET?.trim();
    if (!secret) {
      return next(new Error('JWT_SECRET is not configured'));
    }

    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      !mongoose.isValidObjectId(payload.sub)
    ) {
      return unauthorized(res, 'Invalid token');
    }

    req.user = { id: payload.sub };
    return next();
  } catch (err) {
    if (
      err.name === 'JsonWebTokenError' ||
      err.name === 'TokenExpiredError' ||
      err.name === 'NotBeforeError'
    ) {
      return unauthorized(res, 'Invalid or expired token');
    }
    return next(err);
  }
}
