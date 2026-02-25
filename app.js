const express = require('express');
const multer = require('multer');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const config = require('./config/config');
const recognition = require('./core/recognition');
const { startBot } = require('./bot/bot');

const upload = multer();
const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => res.send('WWE Bot local API (for testing)'));

// POST /api/recognize
// Accepts JSON { imageUrl: '...' } or multipart form 'image' file
app.post('/api/recognize', upload.single('image'), async (req, res) => {
  try {
    if (req.body && req.body.imageUrl) {
      const imageUrl = req.body.imageUrl;
      const info = await recognition.recognize(imageUrl);
      return res.json({ ok: true, result: info });
    }

    if (req.file && req.file.buffer) {
      // Save temporary file to disk so recognition module can process via URL
      const tmpDir = path.join(__dirname, 'tmp');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir);
      const filename = path.join(tmpDir, `upload-${Date.now()}.jpg`);
      fs.writeFileSync(filename, req.file.buffer);
      // We don't have a public URL — recognition.recognize may handle missing OPENAI config and return placeholder
      const info = await recognition.recognize(filename);
      // cleanup
      try { fs.unlinkSync(filename); } catch(e){}
      return res.json({ ok: true, result: info });
    }

    res.status(400).json({ ok: false, error: 'No imageUrl or image file provided' });
  } catch (err) {
    console.error('recognize error', err);
    res.status(500).json({ ok: false, error: err.message || err });
  }
});

const port = process.env.PORT || 3000;

async function main() {
  // start bot (polling) and express
  try {
    await startBot();
  } catch (err) {
    console.error('Bot failed to start:', err.message || err);
  }

  app.listen(port, () => {
    console.log(`Local API listening on http://localhost:${port}`);
  });
}

main();
