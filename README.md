# Cold Email Campaign System

A full-stack automated cold email system. Submit your service details, select a business category and location, and the system finds matching businesses, generates personalized AI emails, sends them, and tracks results.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB (Mongoose) |
| AI (email gen) | Anthropic Claude API |
| Email sending | SendGrid (or Brevo) |
| Business data | Mock DB / Google Places API |

---

## Project Structure

```
cold-email-system/
├── backend/
│   ├── models/
│   │   ├── Campaign.js       # Campaign schema
│   │   ├── Business.js       # Business schema
│   │   └── EmailLog.js       # Email log schema
│   ├── routes/
│   │   ├── campaigns.js      # POST /api/campaigns, GET /api/campaigns
│   │   ├── emails.js         # GET /api/emails, webhook
│   │   └── businesses.js     # GET /api/businesses
│   ├── utils/
│   │   ├── businessLookup.js # Mock DB + Google Places lookup
│   │   ├── emailGenerator.js # Claude AI email generation
│   │   └── emailSender.js    # SendGrid / Brevo / console sender
│   ├── server.js
│   ├── package.json
│   └── .env.example          ← copy to .env and fill in keys
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── CreateCampaign.jsx  # Main form page
│   │   │   ├── Dashboard.jsx       # Campaign stats
│   │   │   └── EmailLogs.jsx       # Email log table
│   │   ├── App.jsx
│   │   ├── api.js                  # Axios API client
│   │   └── main.jsx
│   ├── package.json
│   └── .env                  ← VITE_API_URL already set
└── shared/
    ├── businesses.csv        # Sample business data
    └── seed.js               # Import CSV into MongoDB
```

---

## Quick Start

### 1. Install dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in:

```env
MONGODB_URI=mongodb://localhost:27017/cold_email_system
ANTHROPIC_API_KEY=sk-ant-...          # https://console.anthropic.com/
SENDGRID_API_KEY=SG....               # https://app.sendgrid.com/
SENDGRID_FROM_EMAIL=you@yourdomain.com
```

> **No keys yet?** The system works without any API keys in development mode:
> - Without `ANTHROPIC_API_KEY`: uses template emails instead of AI-generated ones
> - Without `SENDGRID_API_KEY`: prints emails to the console instead of sending
> - Without `MONGODB_URI` connected: campaign data won't persist across restarts

### 3. (Optional) Seed the database

```bash
cd shared
node seed.js
```

### 4. Start development servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Running on http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/businesses?category=&location=` | Find businesses |
| `GET` | `/api/businesses/categories` | List categories |
| `POST` | `/api/campaigns` | Create & launch campaign |
| `POST` | `/api/campaigns/preview` | Preview email (no send) |
| `GET` | `/api/campaigns` | List all campaigns |
| `GET` | `/api/campaigns/:id` | Get campaign status |
| `GET` | `/api/campaigns/:id/logs` | Get campaign email logs |
| `GET` | `/api/emails?status=&page=` | List email logs |
| `GET` | `/api/emails/stats` | Aggregate stats |
| `POST` | `/api/emails/webhook` | SendGrid event webhook |

### POST /api/campaigns — example request body

```json
{
  "senderName": "Sarah Khan",
  "senderContact": "sarah@example.com / +880-1711-000000",
  "serviceDescription": "We offer SEO and social media marketing for local businesses. Our starter plan is ৳5,000/month and includes 10 posts, monthly reporting, and a free audit.",
  "category": "Restaurant",
  "location": "Dhaka, Gulshan",
  "ctaType": "call"
}
```

---

## Switching to Real Business Data

### Option A — Google Places API

1. Enable the Places API in Google Cloud Console
2. Add `GOOGLE_PLACES_API_KEY=your_key` to `backend/.env`
3. The system automatically switches to Google Places

> Note: Google Places does not return email addresses directly. The system generates a best-guess email from the business website domain. For production, add a scraper (Puppeteer/Cheerio) to extract real contact emails.

### Option B — Upload your own CSV

Edit `shared/businesses.csv` with your own data (keep the same columns: name, category, email, phone, address, city), then run:
```bash
node shared/seed.js
```

---

## SendGrid Webhook (open tracking)

To track email opens:
1. Go to SendGrid → Settings → Mail Settings → Event Webhook
2. Set the HTTP POST URL to: `https://yourdomain.com/api/emails/webhook`
3. Enable: Opens, Clicks, Bounces

---

## Rate Limiting

Default: 7 seconds between emails (`EMAIL_DELAY_MS` in `.env`).
Max per campaign: 100 emails (`MAX_EMAILS_PER_CAMPAIGN`).

---

## Deployment

### Backend (e.g. Railway / Render)

```bash
cd backend
# Set all .env variables in your hosting dashboard
npm start
```

### Frontend (e.g. Vercel / Netlify)

```bash
cd frontend
# Set VITE_API_URL=https://your-backend-url.com/api
npm run build
# Deploy the dist/ folder
```

### MongoDB

Use MongoDB Atlas (free tier) for a hosted database:
https://www.mongodb.com/atlas

---

## Key Files to Customize

| File | What to change |
|------|---------------|
| `backend/utils/businessLookup.js` | Add more mock businesses or integrate a real API |
| `backend/utils/emailGenerator.js` | Tweak the AI prompt for different email styles |
| `backend/utils/emailSender.js` | Switch email providers |
| `shared/businesses.csv` | Add your own business contacts |
| `frontend/src/pages/CreateCampaign.jsx` | Add more form fields |
