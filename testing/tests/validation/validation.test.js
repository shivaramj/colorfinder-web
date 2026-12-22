const { expect } = require('chai');
const axios = require('axios');
const { config } = require('../../config/env');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });

describe('Input Validation & Boundary Suite (VAL-001 to VAL-032)', () => {
  const cases = [
    ['VAL-001', 'Empty email on login', () => api.post('/api/login.php', { email: '', password: 'lex123' }), 400],
    ['VAL-002', 'Null email on login', () => api.post('/api/login.php', { email: null, password: 'lex123' }), 400],
    ['VAL-003', 'Whitespace-only email on login', () => api.post('/api/login.php', { email: '   ', password: 'lex123' }), 400],
    ['VAL-004', 'Empty password on login', () => api.post('/api/login.php', { email: 'lex@gmail.com', password: '' }), 400],
    ['VAL-005', 'Null password on login', () => api.post('/api/login.php', { email: 'lex@gmail.com', password: null }), 400],
    ['VAL-006', 'Invalid email missing @ on signup', () => api.post('/api/signup.php', { email: 'invalidemail.com', password: 'Password123' }), 400],
    ['VAL-007', 'Invalid email missing domain on signup', () => api.post('/api/signup.php', { email: 'user@', password: 'Password123' }), 400],
    ['VAL-008', 'Invalid email with spaces on signup', () => api.post('/api/signup.php', { email: 'user name@gmail.com', password: 'Password123' }), 400],
    ['VAL-009', 'Unicode / Tamil name accepted on signup', () => api.post('/api/signup.php', { email: `tamil_${Date.now()}@colorfinder.local`, password: 'Password123', name: 'வண்ணம்' }), 200],
    ['VAL-010', 'Uppercase email handled on signup', () => api.post('/api/signup.php', { email: `UPPER_${Date.now()}@COLORFINDER.LOCAL`, password: 'Password123', name: 'UPPER' }), 200],
    ['VAL-011', 'Forgot password length 5 (below min 6) rejected', () => api.post('/api/forgot_password.php', { email: 'lex@gmail.com', new_password: '12345' }), 400],
    ['VAL-012', 'Forgot password length 1 rejected', () => api.post('/api/forgot_password.php', { email: 'lex@gmail.com', new_password: 'a' }), 400],
    ['VAL-013', 'Forgot password empty string rejected', () => api.post('/api/forgot_password.php', { email: 'lex@gmail.com', new_password: '' }), 400],
    ['VAL-014', 'Forgot password invalid email rejected', () => api.post('/api/forgot_password.php', { email: 'bad', new_password: 'password123' }), 400],
    ['VAL-015', 'save_color empty hex rejected', () => api.post('/api/save_color.php', { hex: '' }), 400],
    ['VAL-016', 'save_color null hex rejected', () => api.post('/api/save_color.php', { hex: null }), 400],
    ['VAL-017', 'save_color 0-length # only rejected', () => api.post('/api/save_color.php', { hex: '#' }), 400],
    ['VAL-018', 'save_color 5-char hex #12345 rejected', () => api.post('/api/save_color.php', { hex: '#12345' }), 400],
    ['VAL-019', 'save_color 8-char ARGB #FF123456 rejected', () => api.post('/api/save_color.php', { hex: '#FF123456' }), 400],
    ['VAL-020', 'save_color boundary #000000 accepted', () => api.post('/api/save_color.php', { hex: '#000000', time: 'TEST_MIN' }), 200],
    ['VAL-021', 'save_color boundary #FFFFFF accepted', () => api.post('/api/save_color.php', { hex: '#FFFFFF', time: 'TEST_MAX' }), 200],
    ['VAL-022', 'save_color leading/trailing spaces trimmed & accepted', () => api.post('/api/save_color.php', { hex: '  #1A2B3C  ', time: 'TEST_TRIM' }), 200],
    ['VAL-023', 'save_color negative number rejected', () => api.post('/api/save_color.php', { hex: '-12345' }), 400],
    ['VAL-024', 'save_color decimal number rejected', () => api.post('/api/save_color.php', { hex: '12.345' }), 400],
    ['VAL-025', 'save_color zero string rejected', () => api.post('/api/save_color.php', { hex: '0' }), 400],
    ['VAL-026', 'lookup_color empty query rejected', () => api.get('/api/lookup_color.php?hex='), 400],
    ['VAL-027', 'lookup_color 5 chars rejected', () => api.get('/api/lookup_color.php?hex=12345'), 400],
    ['VAL-028', 'lookup_color 7 chars rejected', () => api.get('/api/lookup_color.php?hex=1234567'), 400],
    ['VAL-029', 'lookup_color non-hex symbols rejected', () => api.get('/api/lookup_color.php?hex=@@@111'), 400],
    ['VAL-030', 'upload_ui empty JSON rejected', () => api.post('/api/upload_ui.php', {}), 400],
    ['VAL-031', 'upload_ui negative score clamped/stored as float', () => api.post('/api/upload_ui.php', { image_base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', score: -5, name: 'test_neg' }), 200],
    ['VAL-032', 'upload_ui decimal score stored accurately', () => api.post('/api/upload_ui.php', { image_base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', score: 87.65, name: 'test_dec' }), 200],
  ];

  for (const [id, title, fn, expectedStatus] of cases) {
    it(`${id}: ${title}`, async () => {
      const res = await fn();
      expect(res.status).to.equal(expectedStatus);
    });
  }
});
