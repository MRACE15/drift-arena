const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
const rooms = new Map();
const waiting = [];
const makeCode = () => Math.random().toString(36).slice(2, 7).toUpperCase();
function roomSnapshot(room) {
  return [...room.players.values()].map(p => ({ id:p.id, name:p.name, car:p.car, color:p.color, x:p.x, z:p.z, rot:p.rot, airborne:p.airborne }));
}
function joinRoom(socket, code, isPrivate, map) {
  let room = rooms.get(code);
  if (!room) { room = { code, private:isPrivate, map:map || 'mountain', players:new Map() }; rooms.set(code, room); }
  if (room.players.size >= 4) return socket.emit('notice', 'Room is full (maximum 4 players).');
  const player = { id:socket.id, name:'Driver '+(room.players.size+1), car:'Street', color:['#f04b42','#36a3ff','#f5c542','#9b72cf'][room.players.size], x:0, z:0, rot:0, airborne:false };
  room.players.set(socket.id, player); socket.join(code); socket.data.room = code;
  socket.emit('joined', { code, map:room.map, players:roomSnapshot(room), private:room.private });
  io.to(code).emit('players', roomSnapshot(room));
  if (room.players.size >= 2) io.to(code).emit('race-start', { countdown:3 });
}
io.on('connection', socket => {
  socket.on('create-room', ({map}) => { let code; do { code=makeCode(); } while(rooms.has(code)); joinRoom(socket, code, true, map); });
  socket.on('join-room', ({code}) => { const c=String(code||'').trim().toUpperCase(); if(!rooms.has(c)) return socket.emit('notice','Room code not found.'); joinRoom(socket,c,true); });
  socket.on('quick-match', ({map}) => {
    let room = [...rooms.values()].find(r => !r.private && r.map === (map||'mountain') && r.players.size < 4);
    if (!room) { let code; do {code=makeCode();} while(rooms.has(code)); room={code,private:false,map:map||'mountain',players:new Map()}; rooms.set(code,room); }
    joinRoom(socket, room.code, false, room.map);
  });
  socket.on('state', state => {
    const room=rooms.get(socket.data.room); if(!room) return; const p=room.players.get(socket.id); if(!p) return;
    for (const k of ['x','z','rot','airborne','car']) if (state[k] !== undefined) p[k]=state[k];
    socket.to(room.code).emit('player-state', {id:socket.id,...p});
  });
  socket.on('disconnect', () => {
    const code=socket.data.room, room=rooms.get(code); if(!room) return;
    room.players.delete(socket.id); io.to(code).emit('players',roomSnapshot(room));
    if(room.players.size===0) rooms.delete(code);
  });
});
const port=process.env.PORT||3000;
server.listen(port,()=>console.log(`Drift Arena running at http://localhost:${port}`));
