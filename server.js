const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'movement_data.json');

// Đảm bảo thư mục data tồn tại
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// Kiểm tra xem file dữ liệu đã tồn tại chưa, nếu chưa thì tạo file mới
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({}), 'utf8');
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('./')); // Phục vụ các file tĩnh từ thư mục gốc

// Route cho trang chủ
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint để lấy dữ liệu
app.get('/api/movements', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Lỗi khi đọc dữ liệu:', error);
    res.status(500).json({ error: 'Không thể đọc dữ liệu' });
  }
});

// API endpoint để lưu dữ liệu
app.post('/api/movements', (req, res) => {
  try {
    const movementData = req.body;
    fs.writeFileSync(DATA_FILE, JSON.stringify(movementData), 'utf8');
    res.json({ success: true, message: 'Dữ liệu đã được lưu thành công' });
  } catch (error) {
    console.error('Lỗi khi lưu dữ liệu:', error);
    res.status(500).json({ error: 'Không thể lưu dữ liệu' });
  }
});

// API endpoint để thêm một cử động mới
app.post('/api/movements/add', (req, res) => {
  try {
    const { dateKey, hourKey, timestamp } = req.body;
    
    if (!dateKey || hourKey === undefined || !timestamp) {
      return res.status(400).json({ error: 'Thiếu thông tin cần thiết' });
    }

    // Đọc dữ liệu hiện tại
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // Tạo cấu trúc dữ liệu nếu chưa tồn tại
    if (!data[dateKey]) {
      data[dateKey] = {};
    }
    if (!data[dateKey][hourKey]) {
      data[dateKey][hourKey] = [];
    }
    
    // Thêm timestamp mới
    data[dateKey][hourKey].push(timestamp);
    
    // Lưu dữ liệu
    fs.writeFileSync(DATA_FILE, JSON.stringify(data), 'utf8');
    
    res.json({ success: true, message: 'Đã thêm cử động mới' });
  } catch (error) {
    console.error('Lỗi khi thêm cử động:', error);
    res.status(500).json({ error: 'Không thể thêm cử động mới' });
  }
});

// Khởi động server
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});