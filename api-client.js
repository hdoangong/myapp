// API client để tương tác với backend
const API_URL = 'http://localhost:3000/api';

// Hàm lấy dữ liệu từ server
async function fetchMovementData() {
  try {
    const response = await fetch(`${API_URL}/movements`);
    if (!response.ok) {
      throw new Error(`Lỗi HTTP: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu:', error);
    return {};
  }
}

// Hàm lưu toàn bộ dữ liệu lên server
async function saveMovementData(data) {
  try {
    const response = await fetch(`${API_URL}/movements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      throw new Error(`Lỗi HTTP: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Lỗi khi lưu dữ liệu:', error);
    throw error;
  }
}

// Hàm thêm một cử động mới
async function addMovement(dateKey, hourKey, timestamp) {
  try {
    const response = await fetch(`${API_URL}/movements/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ dateKey, hourKey, timestamp }),
    });
    
    if (!response.ok) {
      throw new Error(`Lỗi HTTP: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Lỗi khi thêm cử động:', error);
    throw error;
  }
}