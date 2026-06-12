const express = require('express');
const router = express.Router();
const { findBusinesses } = require('../utils/businessLookup');

// GET /api/businesses?category=restaurant&location=Dhaka
router.get('/', async (req, res) => {
  try {
    const { category, location } = req.query;
    if (!category || !location) {
      return res.status(400).json({ error: 'category and location query params are required.' });
    }
    const businesses = await findBusinesses(category, location);
    res.json({ businesses, total: businesses.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/businesses/categories — list all available categories
router.get('/categories', (req, res) => {
  const categories = [
    'Restaurant', 'Clinic', 'School', 'Hotel', 'Electronics shop',
    'Real estate agency', 'Salon', 'Gym & fitness', 'Pharmacy',
    'Law firm', 'Accounting firm', 'Auto workshop', 'Clothing store', 'Travel agency',
  ];
  res.json(categories);
});

module.exports = router;
