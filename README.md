# Drift Arena — browser multiplayer prototype

A mobile-first 3D racing prototype built with Three.js, Express and Socket.IO.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in a browser.

## Test multiplayer on a local network
- Connect devices to the same Wi-Fi.
- Find the computer's local IP address.
- Open `http://YOUR-COMPUTER-IP:3000` on each device.
- Create a private room on one device and join with its code on the others.

## Deploy for internet play
Deploy this Node.js project to a host that supports persistent WebSocket connections (for example, a Node-capable app host). Use the public HTTPS URL on phones and PCs. Static-only hosting is not enough because room codes and multiplayer state require `server.js`.

## Current prototype scope
- Three selectable circuit themes: Mountain Drift, Mega Stunt, Crash City.
- Third-person 3D driving, keyboard and touch controls, a ramp launch zone.
- Private room codes and quick-match room allocation for up to four clients.
- Basic remote-player position synchronization.
- Garage category display and starter progression UI.

## Important prototype limitations
This is a playable foundation, not a finished commercial game. Car physics, vehicle models, detailed track geometry, robust matchmaking, anti-cheat, persistent accounts, server-authoritative collisions, full damage/deformation, and victory-based unlock tracking still need implementation. The current category lock display is a UI prototype; it does not yet verify opponent victories. Private rooms are intended to expose all cars when the garage selection system is implemented.
