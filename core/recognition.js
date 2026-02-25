const axios = require('axios');
const config = require('../config/config');

/**
 * recognize(imageUrl) -> returns an object with recognition data
 * Note: this is a generic example calling an external endpoint.
 * Replace `OPENAI_VISION_URL` with correct OpenAI Vision endpoint and
 * adjust request body/headers per the provider's API.
 */
async function recognize(imageUrl) {
  if (!config.OPENAI_API_KEY || !config.OPENAI_VISION_URL) {
    console.warn('OpenAI Vision config missing. Returning placeholder.');
    return { name: null, raw: null };
  }

  try {
    const payload = { image: imageUrl };
    const res = await axios.post(config.OPENAI_VISION_URL, payload, {
      headers: {
        Authorization: `Bearer ${config.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 20000
    });

    // Best-effort parse: real API may return different shape
    const data = res.data;
    const name = data?.label || data?.name || data?.object || null;
    return { name, raw: data };
  } catch (err) {
    console.error('recognition error', err?.response?.data || err.message || err);
    throw err;
  }
}

module.exports = { recognize };
