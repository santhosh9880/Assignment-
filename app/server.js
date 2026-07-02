const express = require('express');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ---- Logging: write structured access logs to a file CloudWatch Agent will tail ----
const logDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);
const accessLogStream = fs.createWriteStream(path.join(logDir, 'access.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream }));
app.use(morgan('dev')); // also to stdout for `journalctl`

// ---- In-memory "database" (fine for a demo assignment) ----
let items = [
  { id: 1, name: 'Sample Item', createdAt: new Date().toISOString() }
];
let nextId = 2;

// ---- Health check (used by ALB/monitoring/uptime checks) ----
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

// ---- Simple metrics endpoint (handy for load-test sanity checks) ----
app.get('/metrics', (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    rssMB: (mem.rss / 1024 / 1024).toFixed(2),
    heapUsedMB: (mem.heapUsed / 1024 / 1024).toFixed(2),
    uptimeSec: process.uptime().toFixed(0),
    itemCount: items.length
  });
});

// ---- CRUD API ----
app.get('/api/items', (req, res) => res.json(items));

app.get('/api/items/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

app.post('/api/items', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const item = { id: nextId++, name, createdAt: new Date().toISOString() };
  items.push(item);
  res.status(201).json(item);
});

app.put('/api/items/:id', (req, res) => {
  const item = items.find(i => i.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.name = req.body.name ?? item.name;
  res.json(item);
});

app.delete('/api/items/:id', (req, res) => {
  const idx = items.findIndex(i => i.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  items.splice(idx, 1);
  res.status(204).send();
});

// ---- Artificial delay endpoint: useful to demo latency/bottleneck analysis under load testing ----
app.get('/api/slow', (req, res) => {
  const delayMs = parseInt(req.query.ms) || 500;
  setTimeout(() => res.json({ delayedMs: delayMs }), delayMs);
});

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
});
