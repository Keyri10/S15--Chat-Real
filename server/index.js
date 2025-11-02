// server/index.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || '*',
    methods: ['GET','POST']
  }
});

const PORT = process.env.PORT || 4000;


const rooms = new Map(); 
const users = new Map(); 

function ensureRoom(room) {
  if (!rooms.has(room)) rooms.set(room, new Set());
}


app.get('/rooms', (req, res) => {
  const list = Array.from(rooms.keys());
  res.json({ rooms: list });
});

io.on('connection', socket => {
  console.log('socket connected', socket.id);

  // join-room: { name, room }
  socket.on('join-room', ({ name, room }, cb) => {
    if (!name || !name.trim()) return cb?.({ error: 'Nombre vacío' });
    if (!room || !room.trim()) return cb?.({ error: 'Sala inválida' });

    name = name.trim();
    room = room.trim();

    ensureRoom(room);
    socket.join(room);
    rooms.get(room).add(socket.id);
    users.set(socket.id, { name, room });

    // notify room
    io.to(room).emit('user-connected', { id: socket.id, name });
    // update user list
    const userList = Array.from(rooms.get(room)).map(id => ({ id, name: users.get(id)?.name || 'Anónimo' }));
    io.to(room).emit('user-list', userList);

    cb?.({ ok: true });
  });

  // new-message
  socket.on('new-message', ({ text }, cb) => {
    const u = users.get(socket.id);
    if (!u) return cb?.({ error: 'No estás en una sala' });
    if (!text || !String(text).trim()) return cb?.({ error: 'Mensaje vacío' });

    const payload = {
      id: socket.id,
      name: u.name,
      text: String(text).trim(),
      ts: Date.now()
    };
    io.to(u.room).emit('new-message', payload);
    cb?.({ ok: true });
  });

  socket.on('typing-start', () => {
    const u = users.get(socket.id);
    if (!u) return;
    socket.to(u.room).emit('typing-start', { id: socket.id, name: u.name });
  });

  socket.on('typing-stop', () => {
    const u = users.get(socket.id);
    if (!u) return;
    socket.to(u.room).emit('typing-stop', { id: socket.id });
  });

  socket.on('leave-room', () => {
    const u = users.get(socket.id);
    if (!u) return;
    const { room, name } = u;
    socket.leave(room);
    users.delete(socket.id);
    const set = rooms.get(room);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) rooms.delete(room); 
      else {
        io.to(room).emit('user-disconnected', { id: socket.id, name });
        const userList = Array.from(set).map(id => ({ id, name: users.get(id)?.name || 'Anónimo' }));
        io.to(room).emit('user-list', userList);
      }
    }
  });

  socket.on('disconnect', () => {
    const u = users.get(socket.id);
    if (!u) { console.log('disconnect', socket.id); return; }
    const { room, name } = u;
    users.delete(socket.id);
    const set = rooms.get(room);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) rooms.delete(room);
      else {
        io.to(room).emit('user-disconnected', { id: socket.id, name });
        const userList = Array.from(set).map(id => ({ id, name: users.get(id)?.name || 'Anónimo' }));
        io.to(room).emit('user-list', userList);
      }
    }
    console.log('socket disconnected', socket.id);
  });
});

server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
