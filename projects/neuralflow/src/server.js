// NeuralFlow backend API
// Express.js server exposing /api/features, /api/pricing, and /api/contact.

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());                // Allow frontend (any origin) to call this API
app.use(express.json());        // Parse application/json bodies
app.use(express.static('src/public')); // Serve static files from src/public/

// Always send JSON for /api routes
app.use('/api', (req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

// Reject malformed JSON bodies cleanly (express.json throws SyntaxError on bad input)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON payload.'
    });
  }
  next(err);
});

// ---------------------------------------------------------------------------
// GET /api/features
// Returns 3 AI feature objects: { name, description }
// ---------------------------------------------------------------------------
app.get('/api/features', (req, res) => {
  res.json({
    features: [
      {
        name: 'Neural Processing',
        description: 'Advanced neural network processing'
      },
      {
        name: 'Real-time Learning',
        description: 'Continuous model improvement'
      },
      {
        name: 'Intelligent Automation',
        description: 'Smart task automation'
      }
    ]
  });
});

// ---------------------------------------------------------------------------
// GET /api/pricing
// Returns 3 pricing tier objects: { name, price, features }
// ---------------------------------------------------------------------------
app.get('/api/pricing', (req, res) => {
  res.json([
    {
      name: 'Starter',
      price: 0,
      features: [
        '1,000 inferences/month',
        '1 active model',
        'Community support'
      ]
    },
    {
      name: 'Pro',
      price: 49,
      features: [
        '100,000 inferences/month',
        '10 active models',
        'Priority support',
        'Adaptive learning'
      ]
    },
    {
      name: 'Enterprise',
      price: null,
      features: [
        'Unlimited inferences',
        'Unlimited models',
        'Dedicated support',
        'Custom SLA',
        'On-prem deployment'
      ]
    }
  ]);
});

// ---------------------------------------------------------------------------
// POST /api/contact
// Body: { name, email, message }
// Logs the submission to console, returns { success: true }
// ---------------------------------------------------------------------------
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};

  // Basic validation
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'name, email, and message are required.'
    });
  }

  // Naive email format check
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof email !== 'string' || !emailRe.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'A valid email is required.'
    });
  }

  console.log('[contact]', new Date().toISOString(), { name, email, message });

  return res.json({ success: true });
});

// ---------------------------------------------------------------------------
// 404 for any other /api route
// ---------------------------------------------------------------------------
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found.' });
});

// Generic error handler
app.use((err, req, res, next) => {
  console.error('[error]', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`NeuralFlow API listening on http://localhost:${PORT}`);
});
