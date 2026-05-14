import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import db from './database.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const isDev = process.env.NODE_ENV !== 'production';

if (!isDev) {
  app.use(express.static(join(__dirname, 'public')));
} else {
  app.use(cors({ origin: 'http://localhost:5173' }));
}
app.use(express.json());

function generateTimeSlots(date) {
  const slots = [];
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(y, m - 1, d).getDay();
  if (day === 0 || day === 6) return slots;
  for (let h = 8; h < 17; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  return slots;
}

app.post('/api/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO clients (name, email, phone, password) VALUES (?, ?, ?, ?)');
    const result = stmt.run(name, email, phone, password);
    res.json({ id: result.lastInsertRowid, name, email });
  } catch (e) {
    res.status(400).json({ error: 'El email ya esta registrado' });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const client = db.prepare('SELECT * FROM clients WHERE email = ? AND password = ?').get(email, password);
  if (!client) return res.status(401).json({ error: 'Credenciales invalidas' });
  res.json({ id: client.id, name: client.name, email: client.email });
});

app.post('/api/service/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM service_users WHERE email = ? AND password = ?').get(email, password);
  if (!user) return res.status(401).json({ error: 'Credenciales invalidas' });
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.get('/api/slots', (req, res) => {
  const { date } = req.query;
  if (!date) return res.status(400).json({ error: 'Fecha requerida' });
  const allSlots = generateTimeSlots(date);
  const taken = db.prepare("SELECT time FROM appointments WHERE date = ? AND status != 'cancelled'").all(date);
  const takenTimes = new Set(taken.map(t => t.time));
  const available = allSlots.filter(s => !takenTimes.has(s));
  res.json({ date, available });
});

app.post('/api/appointments', (req, res) => {
  const { client_id, date, time, description } = req.body;
  const existing = db.prepare("SELECT id FROM appointments WHERE date = ? AND time = ? AND status != 'cancelled'").get(date, time);
  if (existing) return res.status(409).json({ error: 'Horario no disponible' });
  const stmt = db.prepare('INSERT INTO appointments (client_id, date, time, description) VALUES (?, ?, ?, ?)');
  const result = stmt.run(client_id, date, time, description);
  res.json({ id: result.lastInsertRowid, client_id, date, time, status: 'pending' });
});

app.get('/api/appointments/client/:clientId', (req, res) => {
  const rows = db.prepare(`
    SELECT a.*, su.name as service_user_name
    FROM appointments a
    LEFT JOIN service_users su ON a.service_user_id = su.id
    WHERE a.client_id = ?
    ORDER BY a.date DESC, a.time DESC
  `).all(req.params.clientId);
  res.json(rows);
});

app.get('/api/service/appointments', (req, res) => {
  const rows = db.prepare(`
    SELECT a.*, c.name as client_name, c.phone as client_phone
    FROM appointments a
    JOIN clients c ON a.client_id = c.id
    ORDER BY a.date DESC, a.time DESC
  `).all();
  res.json(rows);
});

app.patch('/api/appointments/:id/status', (req, res) => {
  const { status, service_user_id } = req.body;
  const valid = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Estado invalido' });
  const stmt = db.prepare('UPDATE appointments SET status = ?, service_user_id = COALESCE(?, service_user_id) WHERE id = ?');
  stmt.run(status, service_user_id || null, req.params.id);
  res.json({ ok: true });
});

if (!isDev) {
  app.get('*', (req, res) => {
    res.sendFile(join(__dirname, 'public', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
