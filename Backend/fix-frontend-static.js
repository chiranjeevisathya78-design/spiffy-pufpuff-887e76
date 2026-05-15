// Small helper server to verify static route mapping for OAuth redirect.
// Usage: node fix-frontend-static.js

const express = require('express');
const path = require('path');

const app = express();
const PORT = 5501;

// Serve Frontend folder so /pages/login.html works.
app.use(express.static(path.join(__dirname, '..', 'Frontend')));

app.listen(PORT, () => {
  console.log(`Static server running at http://127.0.0.1:${PORT}`);
  console.log(`Try: http://127.0.0.1:${PORT}/pages/login.html`);
});

