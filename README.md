# CorePanel

A clean dark-UI desktop app that controls and monitors your PC, homelab servers, Docker containers, files, and AI coding projects — all from one place.

## Features

- **Dashboard** — Live CPU, RAM, disk, network speed, and uptime
- **Windows Tools** — One-click shortcuts to Task Manager, Device Manager, Services, etc.
- **File Organizer** — Scan Downloads/Desktop, preview categorized moves, undo support
- **Server Manager** — Add servers by IP, SSH command execution, online/offline status
- **Docker Manager** — List containers, start/stop/restart, view logs
- **AI Project Brain** — Save project rules/notes, generate AI context prompts

## Tech Stack

- Electron 29 + electron-vite
- React 18 + React Router 6
- Tailwind CSS v4
- Zustand (state management)
- better-sqlite3 (local persistence)
- systeminformation (PC stats)
- ssh2 (SSH connections)
- dockerode (Docker API)

## Prerequisites

- Node.js 18+
- Docker Desktop (optional, for Docker page)

## Setup

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run dist
```
