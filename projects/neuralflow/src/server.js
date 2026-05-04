const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/features', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Neural Inference',
      description: 'Run real-time AI inference at the edge with sub-millisecond latency.',
      icon: 'cpu'
    },
    {
      id: 2,
      name: 'Adaptive Learning',
      description: 'Models that continuously improve from your data without full retraining.',
      icon: 'brain'
    },
    {
      id: 3,
      name: 'Flow Orchestration',
      description: 'Chain AI agents into reliable multi-step workflows with visual tooling.',
      icon: 'workflow'
    }
  ]);
});

app.get('/api/pricing', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Starter',
      price: 0,
      features: ['1,000 inferences/month', '1 active model', 'Community support'],
      cta: 'Get started free'
    },
    {
      id: 2,
      name: 'Pro',
      price: 49,
      features: ['100,000 inferences/month', '10 active models', 'Priority support', 'Adaptive learning'],
      cta: 'Start free trial'
    },
    {
      id: 3,
      name: 'Enterprise',
      price: null,
      features: ['Unlimited inferences', 'Unlimited models', 'Dedicated support', 'Custom SLA', 'On-prem deployment'],
      cta: 'Contact sales'
    }
  ]);
});

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'name, email, and message are required.' });
  }
  console.log('Contact form submission:', { name, email, message });
  res.json({ success: true, message: "Thanks for reaching out! We'll get back to you within 24 hours." });
});

app.listen(3000, () => {
  console.log('NeuralFlow API running on http://localhost:3000');
});
