import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/user-model.js';

function toSafeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        error: {
          message: 'name, email and password are required'
        }
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: {
          message: 'Password must be at least 6 characters'
        }
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        error: {
          message: 'Email already in use'
        }
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash
    });

    return res.status(201).json(toSafeUser(user));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: {
          message: 'Email already in use'
        }
      });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: {
          message: err.message
        }
      });
    }
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return res.status(400).json({
        error: {
          message: 'email and password are required'
        }
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+passwordHash'
    );

    const invalidMessage = 'Invalid email or password';
    if (!user) {
      return res.status(401).json({
        error: {
          message: invalidMessage
        }
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return res.status(401).json({
        error: {
          message: invalidMessage
        }
      });
    }

    const secret = process.env.JWT_SECRET?.trim();
    const expiresIn = process.env.JWT_EXPIRES_IN?.trim();
    if (!secret || !expiresIn) {
      return next(new Error('JWT configuration is missing'));
    }

    const token = jwt.sign({ sub: user._id.toString() }, secret, {
      algorithm: 'HS256',
      expiresIn
    });

    return res.status(200).json({
      token,
      user: toSafeUser(user)
    });
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({
        error: {
          message: 'Unauthorized'
        }
      });
    }

    return res.status(200).json(toSafeUser(user));
  } catch (err) {
    return next(err);
  }
}
