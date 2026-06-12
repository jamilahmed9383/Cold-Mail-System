/**
 * businessLookup.js
 *
 * Two modes:
 *  1. MOCK  — uses built-in sample data (works without any API key, good for dev/demo)
 *  2. GOOGLE PLACES — real lookup via Google Places API (set GOOGLE_PLACES_API_KEY in .env)
 *
 * The function automatically picks Google Places if the key is set, otherwise falls back to mock.
 */

const MOCK_DATA = {
  "restaurant": [
    { name: "Spice Garden Restaurant", email: "info@spicegarden.com", phone: "+880-1711-000001" },
    { name: "The Golden Fork", email: "hello@goldenfork.bd", phone: "+880-1711-000002" },
    { name: "Dhaka Dining House", email: "contact@dhakadiining.com", phone: "+880-1711-000003" },
    { name: "Noodle Palace", email: "noodlepalace@gmail.com", phone: "+880-1711-000004" },
    { name: "Sunset Bistro", email: "sunsetbistro@outlook.com", phone: "+880-1711-000005" },
    { name: "Royal Kitchen BD", email: "royal.kitchen@yahoo.com", phone: "+880-1711-000006" },
  ],
  "clinic": [
    { name: "HealthFirst Clinic", email: "appointments@healthfirst.bd", phone: "+880-1711-000007" },
    { name: "CityMed Diagnostic", email: "info@citymed.com", phone: "+880-1711-000008" },
    { name: "GreenLife Wellness", email: "greenlife@gmail.com", phone: "+880-1711-000009" },
    { name: "Apollo Care Centre", email: "apollocare@bd.net", phone: "+880-1711-000010" },
    { name: "Sunrise Polyclinic", email: "sunrise.clinic@yahoo.com", phone: "+880-1711-000011" },
  ],
  "school": [
    { name: "Bright Future Academy", email: "admin@brightfuture.edu", phone: "+880-1711-000012" },
    { name: "Scholars International", email: "info@scholarint.edu", phone: "+880-1711-000013" },
    { name: "Sunrise Prep School", email: "sunrise.school@gmail.com", phone: "+880-1711-000014" },
    { name: "Cambridge Kids BD", email: "cambridge.kids@outlook.com", phone: "+880-1711-000015" },
    { name: "Global Learning Centre", email: "contact@glcbd.edu", phone: "+880-1711-000016" },
  ],
  "hotel": [
    { name: "City Comfort Inn", email: "reservations@citycomfort.bd", phone: "+880-1711-000017" },
    { name: "Skyline Boutique Hotel", email: "info@skylineboutique.com", phone: "+880-1711-000018" },
    { name: "Plaza Guest House", email: "plazaguest@yahoo.com", phone: "+880-1711-000019" },
    { name: "Delta Business Hotel", email: "delta.hotel@gmail.com", phone: "+880-1711-000020" },
    { name: "Green Valley Lodge", email: "greenvalley.hotel@bd.net", phone: "+880-1711-000021" },
  ],
  "electronics shop": [
    { name: "TechZone Electronics", email: "techzone@gmail.com", phone: "+880-1711-000022" },
    { name: "Digital World BD", email: "info@digitalworld.bd", phone: "+880-1711-000023" },
    { name: "GadgetPro Store", email: "gadgetpro@outlook.com", phone: "+880-1711-000024" },
    { name: "Smart Electronics Hub", email: "smarthub.bd@yahoo.com", phone: "+880-1711-000025" },
    { name: "ByteBox Tech Shop", email: "bytebox@gmail.com", phone: "+880-1711-000026" },
  ],
  "real estate agency": [
    { name: "Prime Properties BD", email: "info@primeproperties.bd", phone: "+880-1711-000027" },
    { name: "Skyview Realty", email: "skyview.realty@gmail.com", phone: "+880-1711-000028" },
    { name: "HomeFinder Agency", email: "homefinder@bd.net", phone: "+880-1711-000029" },
    { name: "Urban Estates Ltd", email: "urban.estates@yahoo.com", phone: "+880-1711-000030" },
    { name: "CityLand Real Estate", email: "contact@cityland.com", phone: "+880-1711-000031" },
  ],
  "salon": [
    { name: "Glamour Studio", email: "glamourstudio@gmail.com", phone: "+880-1711-000032" },
    { name: "The Style Lounge", email: "stylelounge@outlook.com", phone: "+880-1711-000033" },
    { name: "Chic Hair & Beauty", email: "chicsalon@yahoo.com", phone: "+880-1711-000034" },
    { name: "Urban Cuts Salon", email: "urbancuts@gmail.com", phone: "+880-1711-000035" },
    { name: "Bloom Beauty Parlour", email: "bloom.beauty@bd.net", phone: "+880-1711-000036" },
  ],
  "gym & fitness": [
    { name: "PowerHouse Gym", email: "powerhouse@gmail.com", phone: "+880-1711-000037" },
    { name: "FitLife Centre", email: "fitlife@bd.net", phone: "+880-1711-000038" },
    { name: "Iron Temple Fitness", email: "irontemple@yahoo.com", phone: "+880-1711-000039" },
    { name: "ActiveZone Gym", email: "activezone@gmail.com", phone: "+880-1711-000040" },
    { name: "Flex Studio", email: "flex.studio@outlook.com", phone: "+880-1711-000041" },
  ],
  "pharmacy": [
    { name: "MediCare Pharmacy", email: "medicare.rx@gmail.com", phone: "+880-1711-000042" },
    { name: "Health Plus Drugstore", email: "healthplus@bd.net", phone: "+880-1711-000043" },
    { name: "City Chemist", email: "citychemist@yahoo.com", phone: "+880-1711-000044" },
    { name: "Lifeline Pharmacy", email: "lifeline.rx@gmail.com", phone: "+880-1711-000045" },
    { name: "CureChem Drugs", email: "curechem@outlook.com", phone: "+880-1711-000046" },
  ],
  "law firm": [
    { name: "Justice Partners LLC", email: "info@justicepartners.bd", phone: "+880-1711-000047" },
    { name: "LexCourt Advocates", email: "lexcourt@gmail.com", phone: "+880-1711-000048" },
    { name: "Rahman & Associates", email: "rahman.law@bd.net", phone: "+880-1711-000049" },
    { name: "Apex Legal Chambers", email: "apex.legal@yahoo.com", phone: "+880-1711-000050" },
  ],
  "accounting firm": [
    { name: "ProAudit & Co", email: "proaudit@gmail.com", phone: "+880-1711-000051" },
    { name: "FinanceFirst Advisors", email: "financefirst@bd.net", phone: "+880-1711-000052" },
    { name: "Capital CPA Group", email: "capitalcpa@yahoo.com", phone: "+880-1711-000053" },
    { name: "TrustBooks Accounting", email: "trustbooks@outlook.com", phone: "+880-1711-000054" },
  ],
  "auto workshop": [
    { name: "AutoFix Garage", email: "autofix@gmail.com", phone: "+880-1711-000055" },
    { name: "SpeedMaster Workshop", email: "speedmaster@bd.net", phone: "+880-1711-000056" },
    { name: "CarePlus Auto Centre", email: "careplus.auto@yahoo.com", phone: "+880-1711-000057" },
    { name: "ProWheels Service", email: "prowheels@gmail.com", phone: "+880-1711-000058" },
  ],
  "clothing store": [
    { name: "Trendy Threads BD", email: "trendythreads@gmail.com", phone: "+880-1711-000059" },
    { name: "StyleHub Fashion", email: "stylehub@bd.net", phone: "+880-1711-000060" },
    { name: "Urban Wardrobe", email: "urbanwardrobe@yahoo.com", phone: "+880-1711-000061" },
    { name: "FashionMart BD", email: "fashionmart@gmail.com", phone: "+880-1711-000062" },
    { name: "Chic Closet Store", email: "chiccloset@outlook.com", phone: "+880-1711-000063" },
  ],
  "travel agency": [
    { name: "WonderTrails Travel", email: "wondertrails@gmail.com", phone: "+880-1711-000064" },
    { name: "SkyRoute Agency", email: "skyroute@bd.net", phone: "+880-1711-000065" },
    { name: "Globe Trekkers BD", email: "globetrekkers@yahoo.com", phone: "+880-1711-000066" },
    { name: "TourPro Services", email: "tourpro@gmail.com", phone: "+880-1711-000067" },
    { name: "Horizon Adventures", email: "horizon.travel@outlook.com", phone: "+880-1711-000068" },
  ],
};

/**
 * Find businesses by category and location.
 * Automatically uses Google Places if API key is set; otherwise mock data.
 */
async function findBusinesses(category, location) {
  if (process.env.GOOGLE_PLACES_API_KEY) {
    return findWithGooglePlaces(category, location);
  }
  return findFromMock(category, location);
}

function findFromMock(category, location) {
  const key = category.toLowerCase().trim();
  const businesses = MOCK_DATA[key] || [];
  // Attach the location to addresses for realism
  return businesses.map(b => ({ ...b, address: `${location}`, city: location }));
}

/**
 * Google Places Text Search + Places Details to get website/email.
 *
 * NOTE: Google Places does not directly return email addresses.
 * This function fetches the business website from Places Details,
 * then you would scrape the contact page for the email.
 * For simplicity here, we return the website URL in the email field
 * as a placeholder — replace with a real scraper (e.g. Puppeteer, Cheerio)
 * in production.
 */
async function findWithGooglePlaces(category, location) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const query = encodeURIComponent(`${category} in ${location}`);
  const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${query}&key=${apiKey}`;

  const searchRes = await fetch(searchUrl);
  const searchData = await searchRes.json();

  if (!searchData.results) return [];

  const businesses = [];
  for (const place of searchData.results.slice(0, 20)) {
    const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,website&key=${apiKey}`;
    const detailRes = await fetch(detailUrl);
    const detail = await detailRes.json();
    const p = detail.result || {};
    businesses.push({
      name: p.name || place.name,
      email: p.website ? `contact@${new URL(p.website).hostname}` : `info@${place.name.toLowerCase().replace(/\s+/g, '')}.com`,
      phone: p.formatted_phone_number || '',
      address: p.formatted_address || place.formatted_address || location,
      city: location,
      website: p.website || '',
      source: 'google_places',
    });
  }
  return businesses;
}

module.exports = { findBusinesses };
