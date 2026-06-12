/**
 * seed.js — Import businesses.csv into MongoDB
 * Usage: node seed.js
 */

require('dotenv').config({ path: '../backend/.env' });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const Business = require('../backend/models/Business');
  const csv = fs.readFileSync(path.join(__dirname, 'businesses.csv'), 'utf8');
  const lines = csv.trim().split('\n');
  const headers = lines[0].split(',');

  const records = lines.slice(1).map(line => {
    const vals = line.match(/(".*?"|[^,]+)/g) || [];
    const obj = {};
    headers.forEach((h, i) => {
      obj[h.trim()] = (vals[i] || '').replace(/^"|"$/g, '').trim();
    });
    return obj;
  });

  await Business.deleteMany({});
  await Business.insertMany(records.map(r => ({
    name: r.name, category: r.category.toLowerCase(),
    email: r.email, phone: r.phone,
    address: r.address, city: r.city, source: 'csv',
  })));

  console.log(`✅ Inserted ${records.length} businesses`);
  await mongoose.disconnect();
}

seed().catch(console.error);
