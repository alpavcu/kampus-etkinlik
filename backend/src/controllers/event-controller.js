import mongoose from 'mongoose';
import { Event } from '../models/event-model.js';
import { todayStart } from '../utils/date.js';

const KORUNAN_ALANLAR = ['_id', 'createdAt', 'updatedAt', '__v', 'owner'];
const IZINLI_ALANLAR = [
  'title',
  'category',
  'capacity',
  'date',
  'time',
  'location',
  'description'
];

function notFound(res) {
  return res.status(404).json({
    error: {
      message: 'Event not found'
    }
  });
}

function forbidden(res) {
  return res.status(403).json({
    error: {
      message: 'Forbidden'
    }
  });
}

export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category) {
      filter.category = String(category);
    }

    if (search) {
      const guvenli = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = {
        $regex: guvenli,
        $options: 'i'
      };
    }

    const events = await Event.find(filter).sort({ date: 1 });
    return res.json(events);
  } catch (err) {
    return next(err);
  }
}

export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({
      date: { $gte: todayStart() }
    }).sort({
      date: 1,
      time: 1
    });

    return res.json(events);
  } catch (err) {
    return next(err);
  }
}

export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return notFound(res);
    }

    const event = await Event.findById(id);
    if (!event) {
      return notFound(res);
    }

    return res.json(event);
  } catch (err) {
    return next(err);
  }
}

export async function createEvent(req, res, next) {
  try {
    const body = req.body ?? {};
    const data = {};

    for (const key of IZINLI_ALANLAR) {
      if (body[key] !== undefined) {
        data[key] = body[key];
      }
    }

    data.owner = req.user.id;

    const event = await Event.create(data);
    return res.status(201).json(event);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({
        error: {
          message: err.message
        }
      });
    }
    return next(err);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return notFound(res);
    }

    const existingEvent = await Event.findById(id);
    if (!existingEvent) {
      return notFound(res);
    }

    if (!existingEvent.owner || !existingEvent.owner.equals(req.user.id)) {
      return forbidden(res);
    }

    const body = req.body ?? {};

    if (
      typeof body !== 'object' ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        error: {
          message: 'Body is empty'
        }
      });
    }

    const keys = Object.keys(body);
    const korunan = keys.filter((k) => KORUNAN_ALANLAR.includes(k));

    if (korunan.length > 0) {
      return res.status(400).json({
        error: {
          message: `${korunan.join(', ')} cannot be changed`
        }
      });
    }

    const operatorOrNested = keys.filter(
      (k) => k.startsWith('$') || k.includes('.')
    );
    if (operatorOrNested.length > 0) {
      return res.status(400).json({
        error: {
          message: 'Invalid update field'
        }
      });
    }

    const updateData = {};
    for (const key of IZINLI_ALANLAR) {
      if (body[key] !== undefined) {
        updateData[key] = body[key];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: {
          message: 'No valid fields to update'
        }
      });
    }

    const event = await Event.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        returnDocument: 'after',
        runValidators: true
      }
    );

    if (!event) {
      return notFound(res);
    }

    return res.json(event);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({
        error: {
          message: err.message
        }
      });
    }
    return next(err);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return notFound(res);
    }

    const existingEvent = await Event.findById(id);
    if (!existingEvent) {
      return notFound(res);
    }

    if (!existingEvent.owner || !existingEvent.owner.equals(req.user.id)) {
      return forbidden(res);
    }

    await Event.findByIdAndDelete(id);
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
}
