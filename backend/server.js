const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const { exec } = require('child_process');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

setInterval(() => {
  // console.log('HEARTBEAT');
}, 1000);

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length) console.log('Body:', req.body);
  next();
});

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("CRITICAL ERROR: SUPABASE_URL and SUPABASE_KEY must be set in your .env file.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

console.log('Supabase initialized.');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage });

app.post('/upload', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).send('No file uploaded.');

  const filePath = req.file.path;
  const transactions = [];

  try {
    const processData = async () => {
      const { error } = await supabase.from('transactions').insert(transactions);
      if (error) throw error;
      res.status(200).json({ message: 'Parsed and stored in Supabase.', count: transactions.length });
    };

    if (req.file.originalname.endsWith('.csv')) {
      await new Promise((resolve, reject) => {
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', (row) => {
            if (row.Amount < 0 || row.Description.toLowerCase().includes('debit')) {
               transactions.push({
                 date: new Date(row.Date).toISOString(),
                 description: row.Description,
                 amount: Math.abs(parseFloat(row.Amount))
               });
            }
          })
          .on('end', resolve)
          .on('error', reject);
      });
      await processData();
    } else {
      const workbook = xlsx.readFile(filePath);
      const data = xlsx.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
      data.forEach(row => {
          transactions.push({
            date: new Date(row.Date).toISOString(),
            description: row.Description,
            amount: Math.abs(parseFloat(row.Amount))
          });
      });
      await processData();
    }
  } catch (error) {
    console.error('Supabase Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/transactions', async (req, res) => {
  try {
    const { data, error } = await supabase.from('transactions').select('*').order('date', { ascending: false });
    if (error) {
      console.error('Supabase Error (Fetching Transactions):', error);
      let hint = "Check if the 'transactions' table exists in Supabase.";
      if (error.message.includes('row-level security')) {
        hint = "Enable Row Level Security (RLS) policies or disable RLS for the 'transactions' table in Supabase.";
      }
      return res.status(500).json({ error: error.message, hint });
    }
    res.json(data);
  } catch (err) {
    console.error('Server Crash:', err);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});

app.get('/analysis', async (req, res) => {
  try {
    const { data, error } = await supabase.from('transactions').select('amount, date');
    if (error) {
      console.error('Supabase Error (Fetching Analysis):', error);
      return res.status(500).json({ error: error.message, hint: "Check your Supabase connection and table RLS settings." });
    }
  
  const totalExpense = data.reduce((sum, t) => sum + t.amount, 0);
  const monthlyTotals = {};
  
  data.forEach(t => {
    const d = new Date(t.date);
    const month = `${d.getFullYear()}-${d.getMonth() + 1}`;
    monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
  });

    res.json({ totalExpense, monthlyTotals, count: data.length });
  } catch (err) {
    console.error('Analysis Crash:', err);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});

app.delete('/reset', async (req, res) => {
  try {
    const { error } = await supabase.from('transactions').delete().not('date', 'is', null);
    if (error) {
      console.error('Supabase Delete Error:', error);
      return res.status(500).json({ error: error.message });
    }
    res.json({ message: 'All transactions cleared successfully.' });
  } catch (err) {
    console.error('Reset Crash:', err);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
});

app.post('/predict-expense', (req, res) => {
  exec(`python ../ml/predict.py`, (error, stdout, stderr) => {
    if (error) {
      console.error('ML Predict Error:', error);
      return res.status(500).json({ error: error.message });
    }
    const output = stdout.trim();
    try {
        const lastLine = output.split('\n').pop().trim();
        const result = JSON.parse(lastLine);
        res.json(result);
    } catch (e) {
        console.error('ML Parse Error:', e, 'Output:', output);
        res.status(500).json({ error: 'Failed to parse ML output', details: output });
    }
  });
});

app.post('/cluster-behavior', (req, res) => {
  exec(`python ../ml/cluster.py`, (error, stdout, stderr) => {
    if (error) {
      console.error('ML Cluster Error:', error);
      return res.status(500).json({ error: error.message });
    }
    const output = stdout.trim();
    try {
        const lastLine = output.split('\n').pop().trim();
        const result = JSON.parse(lastLine);
        res.json(result);
    } catch (e) {
        console.error('ML Parse Error:', e, 'Output:', output);
        res.status(500).json({ error: 'Failed to parse ML output', details: output });
    }
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
