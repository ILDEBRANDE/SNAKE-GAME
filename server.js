// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Simple in-memory leaderboard
let leaderboard = [];
const MAX = 10;

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Send current leaderboard to new client
  socket.emit('leaderboard', leaderboard);

  socket.on('submitScore', ({ name, score }) => {
    if (typeof score !== 'number' || score <= 0) return;

    const entry = {
      name: (name || 'Anonymous').slice(0, 20),
      score,
      date: new Date().toISOString()
    };

    leaderboard.push(entry);
    leaderboard.sort((a, b) => b.score - a.score);
    if (leaderboard.length > MAX) leaderboard.length = MAX;

    io.emit('leaderboard', leaderboard);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
