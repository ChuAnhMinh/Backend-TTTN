import { Ollama } from 'ollama';
import { supabase } from '../config/supabase.js';

// Kết nối tới Ollama đang chạy trên máy local
const ollama = new Ollama({ host: process.env.OLLAMA_HOST || 'http://localhost:11434' });

export const recommendPC = async (userPrompt) => {
  try {
    // 1. Truy vấn danh sách sản phẩm thực tế từ Supabase Database
    const { data: products, error } = await supabase
      .from('products')
      .select('id, name, price, stock_quantity');

    if (error) throw error;

    // 2. Chuẩn bị Context dữ liệu kho hàng cho AI
    const systemPrompt = `
    Bạn là chuyên gia tư vấn build PC cho cửa hàng.
    Dưới đây là danh sách sản phẩm hiện có trong kho hàng:
    ${JSON.stringify(products, null, 2)}

    Hãy dựa vào danh sách trên để tư vấn cho khách hàng. Chỉ đề xuất các sản phẩm có trong danh sách.
    `;

    // 3. Gọi Ollama Local AI (Model Qwen 2.5 7B)
    const response = await ollama.chat({
      model: 'qwen2.5:7b',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    });

    return response.message.content;
  } catch (err) {
    console.error('Lỗi AI Service:', err);
    throw err;
  }
};