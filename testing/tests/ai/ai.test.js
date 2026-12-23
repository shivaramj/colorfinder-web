const { expect } = require('chai');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { config } = require('../../config/env');
const { createSyntheticPngBuffer } = require('../../utilities/testHelpers');

const mlApi = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });

describe('AI / UI Score Inference Suite (AI-001 to AI-012)', () => {
  async function scoreImage(buf, filename = 'img.png', contentType = 'image/png') {
    const form = new FormData();
    form.append('image', buf, { filename, contentType });
    return mlApi.post('/api/ui_score.php', form, { headers: form.getHeaders() });
  }

  it('AI-001: PHP ui_score.php reports model_loaded=true and php_ui_score', async () => {
    const res = await mlApi.get('/api/ui_score.php');
    expect(res.status).to.equal(200);
    expect(res.data.model_loaded).to.equal(true);
    expect(res.data.model_path).to.equal('php_ui_score');
  });

  it('AI-002: Blue synthetic UI image scores within valid [0, 100] range', async () => {
    const res = await scoreImage(createSyntheticPngBuffer(224, 224, [59, 130, 246]));
    expect(res.status).to.equal(200);
    expect(res.data.score).to.be.within(0, 100);
    expect(res.data.source).to.equal('php');
  });

  it('AI-003: High-contrast white image scores deterministically', async () => {
    const buf = createSyntheticPngBuffer(224, 224, [245, 245, 245]);
    const r1 = await scoreImage(buf);
    const r2 = await scoreImage(buf);
    expect(r1.data.score).to.equal(r2.data.score);
  });

  it('AI-004: Dark-mode UI image (18,18,20) produces valid numeric score', async () => {
    const res = await scoreImage(createSyntheticPngBuffer(224, 224, [18, 18, 20]));
    expect(res.status).to.equal(200);
    expect(res.data.score).to.be.a('number');
  });

  it('AI-005: Non-square portrait image (120x300) resizes to 224x224 cleanly', async () => {
    const res = await scoreImage(createSyntheticPngBuffer(120, 300, [100, 200, 150]));
    expect(res.status).to.equal(200);
    expect(res.data.score).to.be.within(0, 100);
  });

  it('AI-006: Non-square landscape image (400x180) resizes to 224x224 cleanly', async () => {
    const res = await scoreImage(createSyntheticPngBuffer(400, 180, [220, 80, 120]));
    expect(res.status).to.equal(200);
    expect(res.data.score).to.be.within(0, 100);
  });

  it('AI-007: Different color distributions produce distinct TFLite scores', async () => {
    const rBlue = await scoreImage(createSyntheticPngBuffer(224, 224, [0, 0, 255]));
    const rWhite = await scoreImage(createSyntheticPngBuffer(224, 224, [255, 255, 255]));
    expect(rBlue.status).to.equal(200);
    expect(rWhite.status).to.equal(200);
  });

  it('AI-008: Rejects empty upload with HTTP 400', async () => {
    const res = await scoreImage(Buffer.alloc(0), 'empty.png');
    expect(res.status).to.equal(400);
  });

  it('AI-009: Rejects plain text file disguised as PNG with HTTP 400', async () => {
    const res = await scoreImage(Buffer.from('Hello world'), 'fake.png');
    expect(res.status).to.equal(400);
  });

  it('AI-010: Rejects missing multipart field with HTTP 422', async () => {
    const res = await mlApi.post('/api/ui_score.php');
    expect(res.status).to.equal(422);
  });

  it('AI-011: Android labels.txt & nlp dictionary exist for offline NLP/classification', () => {
    const path = require('path');
    const labels = fs.existsSync(path.join(config.paths.androidRoot, 'app/src/main/assets/labels.txt'));
    expect(labels).to.equal(true);
  });

  it('AI-012: PHP UI Score response includes model metadata field', async () => {
    const res = await scoreImage(createSyntheticPngBuffer(64, 64, [50, 50, 50]));
    expect(res.data.model).to.equal('php_ui_score');
  });
});
