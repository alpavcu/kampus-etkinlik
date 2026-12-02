import 'dotenv/config';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from './config/database.js';
import { Event } from './models/event-model.js';
import { User } from './models/user-model.js';
import { seedEvents } from './data/seed-events.js';

async function runSeed() {
  try {
    await connectDatabase();
    await Event.deleteMany({});
    await User.deleteMany({});

    const randomPassword = crypto.randomBytes(24).toString('hex');
    const passwordHash = await bcrypt.hash(randomPassword, 10);

    const seedUser = await User.create({
      name: 'Seed Kullanıcı',
      email: 'seed@kampus.edu.tr',
      passwordHash
    });

    const eventsWithOwner = seedEvents.map((ev) => ({
      ...ev,
      owner: seedUser._id
    }));

    const created = await Event.insertMany(eventsWithOwner);
    console.log(
      `Seed tamamlandı: 1 kullanıcı, ${created.length} etkinlik eklendi`
    );
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed hatası:', err.message);
    process.exit(1);
  }
}

runSeed();
