// import 'dotenv/config';
// import mongoose from 'mongoose';
// import bcrypt from 'bcryptjs';
// import { fileURLToPath } from 'url';
// import { Admin, Profile, Tech, Service, Experience, Project, Message } from './models/index.js';
// import * as data from './seedData.js';

// // Creates the admin account from .env if it does not exist yet (runs on every server start).
// export async function ensureAdmin() {
//   const email = (process.env.ADMIN_EMAIL || 'admin@gmail.com').toLowerCase();
//   const exists = await Admin.findOne({ email });
//   if (!exists) {
//     await Admin.create({ email, password: await bcrypt.hash(process.env.ADMIN_PASSWORD || '123456', 10) });
//     console.log(`Admin created: ${email}`);
//   }
// }

// // Fills only empty collections, preserving everything already edited in Admin.
// export async function seedIfEmpty() {
//   let seeded = false;
//   if (!(await Profile.countDocuments())) { await Profile.create(data.profile); seeded = true; }
//   if (!(await Tech.countDocuments())) { await Tech.insertMany(data.techs); seeded = true; }
//   if (!(await Service.countDocuments())) { await Service.insertMany(data.services); seeded = true; }
//   if (!(await Experience.countDocuments())) { await Experience.insertMany(data.experience); seeded = true; }
//   if (!(await Project.countDocuments())) {
//     for (const project of data.projects) await Project.create(project);
//     seeded = true;
//   }
//   if (seeded) console.log('Missing demo content added — edit everything at /admin-side');
// }

// // Moves known legacy demo values into the database so Admin and the public site stay identical.
// // Exact legacy checks ensure custom Admin edits are never overwritten.
// export async function syncPortfolioContent() {
//   const profile = await Profile.findOne();
//   if (profile) {
//     let changed = false;
//     if ((profile.roles || []).join('|') === 'Freelancer|Developer|Digital Creator') {
//       profile.roles = data.profile.roles;
//       changed = true;
//     }

//     const legacyKeywords = (
//       profile.keywordsLabel === 'What I work with'
//       && profile.keywordsIntro === 'I design and engineer with'
//       && profile.keywords?.[0] === 'React'
//     ) || (
//       profile.keywordsLabel === 'How I create value'
//       && profile.keywordsIntro === 'I turn ambitious ideas into'
//       && profile.keywords?.[0] === 'clear strategies'
//     );
//     if (legacyKeywords) {
//       profile.keywordsLabel = data.profile.keywordsLabel;
//       profile.keywordsIntro = data.profile.keywordsIntro;
//       profile.keywords = data.profile.keywords;
//       profile.keywordsOutro = data.profile.keywordsOutro;
//       changed = true;
//     }

//     if (changed) await profile.save();

//     // Schema defaults can mask keys absent from older MongoDB documents.
//     // Persist only truly missing keys and preserve every Admin customisation.
//     const rawProfile = await Profile.collection.findOne({ _id: profile._id });
//     const missing = {};
//     for (const [key, value] of Object.entries(data.profile)) {
//       if (rawProfile?.[key] === undefined) missing[key] = value;
//     }
//     if (Object.keys(missing).length) await Profile.updateOne({ _id: profile._id }, { $set: missing });
//   }

//   const requiredTechs = data.techs.filter(({ name }) => ['aws', 'python'].includes(name.toLowerCase()));
//   const last = await Tech.findOne().sort('-order').select('order').lean();
//   let nextOrder = (last?.order ?? -1) + 1;

//   for (const required of requiredTechs) {
//     const existing = await Tech.findOne({ name: { $regex: `^${required.name}$`, $options: 'i' } });
//     if (!existing) {
//       await Tech.create({ ...required, order: nextOrder++ });
//       continue;
//     }

//     let changed = false;
//     if (!existing.category) { existing.category = required.category; changed = true; }
//     if (!existing.color) { existing.color = required.color; changed = true; }
//     if (!existing.logo || (required.name === 'AWS' && existing.logo.includes('amazonwebservices'))) {
//       existing.logo = required.logo;
//       changed = true;
//     }
//     if (changed) await existing.save();
//   }

//   // Budget collection was removed from the contact flow in favour of phone.
//   // Remove the retired keys from existing MongoDB documents as well.
//   await Promise.all([
//     Profile.collection.updateMany({}, { $unset: { contactBudgetLabel: '', budgetOptions: '' } }),
//     Message.collection.updateMany({}, { $unset: { budget: '' } }),
//   ]);
// }

// async function seed() {
//   await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nafees_portfolio');
//   const force = process.argv.includes('--force');
//   if (force) await Promise.all([Profile, Tech, Service, Experience, Project].map((Model) => Model.deleteMany({})));
//   await seedIfEmpty();
//   await syncPortfolioContent();
//   await ensureAdmin();
//   console.log('Seed complete' + (force ? ' (forced reset)' : ''));
//   await mongoose.disconnect();
// }

// if (process.argv[1] === fileURLToPath(import.meta.url)) seed().catch((error) => { console.error(error); process.exit(1); });


import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

import {
  Admin,
  Profile,
  Tech,
  Service,
  Experience,
  Project,
  Message,
} from './models/index.js';

import * as data from './seedData.js';

// ==========================================
// MONGODB CONNECTION
// ==========================================

export async function connectDB() {
  try {
    const mongoURI =
      process.env.MONGO_URI ||
      'mongodb://127.0.0.1:27017/nafees_portfolio';

    console.log('\n====================================');
    console.log('Connecting to MongoDB...');

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    const connection = mongoose.connection;

    console.log('====================================');
    console.log('MongoDB Connected Successfully');
    console.log(`Database Name : ${connection.name}`);
    console.log(`Database Host : ${connection.host}`);
    console.log(`Database Port : ${connection.port ?? 'Atlas / SRV'}`);
    console.log(`Ready State   : ${connection.readyState}`);
    console.log(
      `Connection    : ${
        mongoURI.startsWith('mongodb+srv://')
          ? 'MongoDB Atlas (SRV)'
          : 'MongoDB (standard URI)'
      }`
    );
    console.log('====================================\n');

    return connection;
  } catch (error) {
    console.error('\nMongoDB Connection Failed');
    console.error(`Reason: ${error.message}`);
    throw error;
  }
}

// ==========================================
// ENSURE ADMIN ACCOUNT
// ==========================================

export async function ensureAdmin() {
  const email = (
    process.env.ADMIN_EMAIL || 'admin@gmail.com'
  ).toLowerCase();

  const exists = await Admin.findOne({ email });

  if (!exists) {
    const hashedPassword = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || '123456',
      10
    );

    await Admin.create({
      email,
      password: hashedPassword,
    });

    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }
}

// ==========================================
// SEED EMPTY COLLECTIONS
// ==========================================

export async function seedIfEmpty() {
  let seeded = false;

  if (!(await Profile.countDocuments())) {
    await Profile.create(data.profile);
    seeded = true;
    console.log('Profile seeded');
  }

  if (!(await Tech.countDocuments())) {
    await Tech.insertMany(data.techs);
    seeded = true;
    console.log('Technologies seeded');
  }

  if (!(await Service.countDocuments())) {
    await Service.insertMany(data.services);
    seeded = true;
    console.log('Services seeded');
  }

  if (!(await Experience.countDocuments())) {
    await Experience.insertMany(data.experience);
    seeded = true;
    console.log('Experience seeded');
  }

  if (!(await Project.countDocuments())) {
    for (const project of data.projects) {
      await Project.create(project);
    }

    seeded = true;
    console.log('Projects seeded');
  }

  if (seeded) {
    console.log(
      'Missing demo content added — edit at /admin-side'
    );
  } else {
    console.log('Existing portfolio content preserved');
  }
}

// ==========================================
// SYNC PORTFOLIO CONTENT
// ==========================================

export async function syncPortfolioContent() {
  const profile = await Profile.findOne();

  if (profile) {
    let changed = false;

    if (
      (profile.roles || []).join('|') ===
      'Freelancer|Developer|Digital Creator'
    ) {
      profile.roles = data.profile.roles;
      changed = true;
    }

    const legacyKeywords =
      (
        profile.keywordsLabel === 'What I work with' &&
        profile.keywordsIntro === 'I design and engineer with' &&
        profile.keywords?.[0] === 'React'
      ) ||
      (
        profile.keywordsLabel === 'How I create value' &&
        profile.keywordsIntro === 'I turn ambitious ideas into' &&
        profile.keywords?.[0] === 'clear strategies'
      );

    if (legacyKeywords) {
      profile.keywordsLabel = data.profile.keywordsLabel;
      profile.keywordsIntro = data.profile.keywordsIntro;
      profile.keywords = data.profile.keywords;
      profile.keywordsOutro = data.profile.keywordsOutro;
      changed = true;
    }

    if (changed) {
      await profile.save();
    }

    // Preserve existing Admin customizations.
    // Only add keys missing from the raw MongoDB document.

    const rawProfile = await Profile.collection.findOne({
      _id: profile._id,
    });

    const missing = {};

    for (const [key, value] of Object.entries(data.profile)) {
      if (rawProfile?.[key] === undefined) {
        missing[key] = value;
      }
    }

    if (Object.keys(missing).length) {
      await Profile.updateOne(
        { _id: profile._id },
        { $set: missing }
      );
    }
  }

  // ==========================================
  // REQUIRED TECHNOLOGIES
  // ==========================================

  const requiredTechs = data.techs.filter(({ name }) =>
    ['aws', 'python'].includes(name.toLowerCase())
  );

  const last = await Tech.findOne()
    .sort('-order')
    .select('order')
    .lean();

  let nextOrder = (last?.order ?? -1) + 1;

  for (const required of requiredTechs) {
    const escapedName = required.name.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const existing = await Tech.findOne({
      name: {
        $regex: `^${escapedName}$`,
        $options: 'i',
      },
    });

    if (!existing) {
      await Tech.create({
        ...required,
        order: nextOrder++,
      });

      continue;
    }

    let changed = false;

    if (!existing.category) {
      existing.category = required.category;
      changed = true;
    }

    if (!existing.color) {
      existing.color = required.color;
      changed = true;
    }

    if (
      !existing.logo ||
      (
        required.name === 'AWS' &&
        existing.logo.includes('amazonwebservices')
      )
    ) {
      existing.logo = required.logo;
      changed = true;
    }

    if (changed) {
      await existing.save();
    }
  }

  // ==========================================
  // REMOVE LEGACY BUDGET FIELDS
  // ==========================================

  await Promise.all([
    Profile.collection.updateMany(
      {},
      {
        $unset: {
          contactBudgetLabel: '',
          budgetOptions: '',
        },
      }
    ),

    Message.collection.updateMany(
      {},
      {
        $unset: {
          budget: '',
        },
      }
    ),
  ]);

  console.log('Portfolio content synchronized');
}

// ==========================================
// MAIN SEED FUNCTION
// ==========================================

async function seed() {
  try {
    await connectDB();

    const force = process.argv.includes('--force');

    if (force) {
      console.log('Force reset enabled');

      await Promise.all(
        [Profile, Tech, Service, Experience, Project].map(
          (Model) => Model.deleteMany({})
        )
      );

      console.log('Existing portfolio collections cleared');
    }

    await seedIfEmpty();

    await syncPortfolioContent();

    await ensureAdmin();

    // ==========================================
    // COLLECTION STATISTICS
    // ==========================================

    console.log('\nDATABASE COLLECTION SUMMARY');
    console.log('------------------------------------');

    const stats = {
      Profiles: await Profile.countDocuments(),
      Technologies: await Tech.countDocuments(),
      Services: await Service.countDocuments(),
      Experiences: await Experience.countDocuments(),
      Projects: await Project.countDocuments(),
      Messages: await Message.countDocuments(),
      Admins: await Admin.countDocuments(),
    };

    for (const [collection, count] of Object.entries(stats)) {
      console.log(`${collection.padEnd(15)} : ${count}`);
    }

    console.log('------------------------------------');

    console.log(
      `\nSeed complete${force ? ' (forced reset)' : ''}`
    );
  } catch (error) {
    console.error('\nSeed failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log('MongoDB disconnected');
    }
  }
}

// ==========================================
// RUN SEED DIRECTLY
// ==========================================

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) ===
    fileURLToPath(
      new URL(`file://${process.argv[1].replace(/\\/g, '/')}`).href
    )
) {
  seed();
}
