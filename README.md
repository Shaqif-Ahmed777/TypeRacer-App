 TypeRacer

A real-time, two-player typing race. Two people join the same room, a synced countdown starts the race, and each player watches the other's progress live as they type. When both finish, their WPM scores are compared to decide the winner.

## Features

- Live opponent progress: every keystroke is broadcast to the room over WebSockets
- Synced countdown that starts the race for both players at the same time
- Per-character feedback: correct, incorrect and untyped characters are colored differently
- WPM calculation for each player, with a winner shown at the end
- One-click reset to race again

## Run it locally

# 1. Start the server (http://localhost:3001)
- cd typeracer-server
- npm install
- node index.js

# 2. In a second terminal, start the client
- cd typeracer-client
- npm install
- npm run dev
