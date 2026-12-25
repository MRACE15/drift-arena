const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
app.get('/health', (_, res) => res.json({ ok: true, game: 'Drift Arena' }));
const rooms = new Map();
const waiting = [];
const makeCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();
function roomState(room) { return { code: room.code, map: room.map, players: [...room.players.values()].map(p => ({ id:p.id, name:p.name, color:p.color, x:p.x, z:p.z, rot:p.rot, speed:p.speed, ready:p.ready })) }; }
function joinRoom(socket, room, name, color) {
  if (room.players.size >= 4) return socket.emit('notice', 'Room is full.');
  room.players.set(socket.id, { id:socket.id, name:(name || 'Racer').slice(0,14), color:color || '#e8ff45', x:0, z:0, rot:0, speed:0, ready:true });
  socket.join(room.code); socket.data.room = room.code;
  socket.emit('joined', { code:room.code, map:room.map, players:room.players.size });
  io.to(room.code).emit('roomUpdate', roomState(room));
  if (room.players.size >= 2 && !room.started) { room.started = true; io.to(room.code).emit('raceStart', { countdown:3, map:room.map }); }
}
io.on('connection', socket => {
  socket.on('createRoom', ({ name, color, map }) => {
    const code = makeCode(); const room = { code, map:map || 'mountain', players:new Map(), started:false, private:true };
    rooms.set(code, room); joinRoom(socket, room, name, color);
  });
  socket.on('joinRoom', ({ code, name, color }) => {
    const room = rooms.get(String(code || '').trim().toUpperCase());
    if (!room) return socket.emit('notice', 'Room code not found.');
    joinRoom(socket, room, name, color);
  });
  socket.on('quickPlay', ({ name, color, map }) => {
    // Match only with another waiting racer; never silently start a solo race.
    let room = [...rooms.values()].find(r => !r.private && !r.started && r.map === (map || 'mountain') && r.players.size < 4);
    if (!room) { const code = makeCode(); room = { code, map:map || 'mountain', players:new Map(), started:false, private:false }; rooms.set(code, room); }
    joinRoom(socket, room, name, color);
    if (room.players.size === 1) socket.emit('waitingOpponent', 'Searching for an opponent…');
  });
  socket.on('state', data => {
    const code = socket.data.room, room = rooms.get(code), p = room && room.players.get(socket.id);
    if (!p || !room.started) return;
    p.x = Number(data.x)||0; p.z = Number(data.z)||0; p.rot = Number(data.rot)||0; p.speed = Number(data.speed)||0;
    socket.to(code).emit('opponentState', { id:socket.id, x:p.x, z:p.z, rot:p.rot, speed:p.speed });
  });
  socket.on('lap', data => { const code=socket.data.room; if(code) socket.to(code).emit('opponentLap', {id:socket.id, lap:data.lap}); });
  socket.on('disconnect', () => {
    const code=socket.data.room, room=rooms.get(code); if(!room) return;
    room.players.delete(socket.id); io.to(code).emit('roomUpdate', roomState(room));
    if(room.players.size===0) rooms.delete(code);
    else if(room.players.size===1 && !room.private) { room.started=false; [...room.players.keys()].forEach(id=>io.to(id).emit('waitingOpponent','Opponent disconnected. Searching again…')); }
  });
});
const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => console.log(`Drift Arena listening on ${port}`));
