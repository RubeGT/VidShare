# VidShare

A simplified video sharing platform similar to YouTube/GoFile. Upload videos, watch from the homepage, no accounts or passwords — just a username saved in your browser.

## Features

- **Username registration** — Set a username once (stored in localStorage)
- **Video upload** — MP4, WebM, OGG (max 500MB)
- **Auto thumbnails** — Captured from the first second of your video
- **Unique URLs** — Each video gets a link like `/v/abc123`
- **Dark theme** — Minimal, responsive UI

## Quick Start

### Prerequisites

- Node.js 18+ 

### Installation

```bash
cd vidshare
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running

```bash
npm start
```

The server runs on port 3000 by default. Set `PORT` to use a different port:

```bash
PORT=8080 npm start
```

## Project Structure

```
vidshare/
├── server/
│   ├── index.js          # Express server
│   ├── database.js       # SQLite setup
│   └── routes/
│       └── upload.js     # Upload API
├── public/
│   ├── index.html        # Homepage
│   ├── upload.html       # Upload page
│   ├── video.html        # Video watch page
│   ├── css/style.css
│   └── js/
│       ├── auth.js       # Username (localStorage)
│       ├── home.js       # Homepage logic
│       ├── upload.js     # Upload + thumbnail capture
│       └── video.js      # Video page logic
├── uploads/              # Stored videos & thumbnails
├── data/                 # SQLite database
└── package.json
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/videos` | List all videos |
| GET | `/api/videos/:id` | Get video metadata |
| POST | `/api/upload` | Upload video (multipart) |

## Safety

- File size limit: 500MB
- Allowed types: MP4, WebM, OGG
- Server-side validation on uploads
