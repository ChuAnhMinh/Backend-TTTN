import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { supabase } from './config/supabase.js';
import { recommendPC } from './services/aiService.js';

dotenv.config();
const app = express();


app.use(cors());
app.use(express.json());


app.get('/api/products', async (req, res) => {
  try {
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


app.post('/api/ai/recommend', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ success: false, error: 'Vui Long Nhap Cau Hoi.' });
  }

  try {
    const result = await recommendPC(prompt);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Loi xu ly o AI Service' });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend chay thanh cong tai http://localhost:${PORT}`);
});