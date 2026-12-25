# DRIFT ARENA — Rebuild prototype

A mobile-first browser 3D arcade racing prototype using Three.js, Express and Socket.IO.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## Render deployment
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Use a Web Service (not static site). The server listens on `0.0.0.0` and `process.env.PORT`.

## Included
- Three selectable fixed-loop circuits with road edges, start/finish gantry, checkpoints, scenery and ramps.
- Procedurally modelled sports-car shape (body, cabin, roof, wheels, rims, lights, spoiler), third-person chase camera.
- Keyboard controls and touch controls for steering, throttle, brake and handbrake.
- Socket.IO private room codes and Quick Play queue behavior: solo players wait; race starts only after a second player joins.
- Up to four players per room; opponent position updates.

## Prototype limitations
This is a playable foundation, not a finished commercial game. The current physics are arcade approximations; collision damage, server-authoritative physics, secure accounts, persistent unlock progression, full race result validation, polished car assets/audio and robust matchmaking across regions still need implementation. Three.js is loaded from jsDelivr, so the browser needs internet access.
