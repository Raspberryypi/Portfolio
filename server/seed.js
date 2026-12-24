// Run this to copy the projects in data.js into MongoDB
const mongoose = require('mongoose');
const Project = require('./models/Project');
const data = require('./data');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const project of data.projects) {
    // "upsert": update the project with this id, or create it
    await Project.updateOne({ id: project.id }, project, { upsert: true });
  }
  console.log('Saved', data.projects.length, 'projects');
}

seed()
  .catch((err) => console.error('Seed failed:', err.message))
  .finally(() => mongoose.disconnect());
