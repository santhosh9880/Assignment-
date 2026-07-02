// Minimal smoke test: boots the server, hits /health, exits 0/1.
// Kept dependency-free so it runs fast in CI without extra installs.
const http = require('http');
const { spawn } = require('child_process');

const PORT = 4001;
const server = spawn('node', ['server.js'], { env: { ...process.env, PORT } });

let settled = false;
function finish(code) {
  if (settled) return;
  settled = true;
  server.kill();
  process.exit(code);
}

server.stdout.on('data', (data) => {
  if (data.toString().includes('listening')) {
    http.get(`http://localhost:${PORT}/health`, (res) => {
      if (res.statusCode === 200) {
        console.log('✔ /health check passed');
        finish(0);
      } else {
        console.error('✘ /health returned', res.statusCode);
        finish(1);
      }
    }).on('error', (err) => {
      console.error('✘ request failed', err);
      finish(1);
    });
  }
});

setTimeout(() => {
  console.error('✘ timeout waiting for server to start');
  finish(1);
}, 5000);
