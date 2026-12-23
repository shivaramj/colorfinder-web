const { expect } = require('chai');
const axios = require('axios');
const { config } = require('../../config/env');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });
const mlApi = axios.create({ baseURL: config.mlApiBaseUrl, validateStatus: () => true });

describe('Smoke API Suite', () => {
  it('API-001: PHP backend get_colors endpoint responds HTTP 200 with JSON', async () => {
    const res = await api.get('/api/get_colors.php');
    expect(res.status).to.equal(200);
    expect(res.data).to.have.property('success', true);
    expect(res.data.colors).to.be.an('array');
  });

  it('API-002: PHP backend get_ui_images endpoint responds HTTP 200 with JSON', async () => {
    const res = await api.get('/api/get_ui_images.php');
    expect(res.status).to.equal(200);
    expect(res.data).to.have.property('success', true);
    expect(res.data.images).to.be.an('array');
  });

  it('API-003: PHP backend ui_score.php health endpoint responds ok', async () => {
    const res = await api.get('/api/ui_score.php');
    expect(res.status).to.equal(200);
    expect(res.data).to.have.property('status', 'ok');
    expect(res.data).to.have.property('model_loaded', true);
  });
});
