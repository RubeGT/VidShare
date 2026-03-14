const express = require('express');
const path = require('path');
const cors = require('cors');
const { getAllVideos, getVideoById, insertVideo } = require('./database');
const uploadRouter = require('./routes/upload');

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure data directories exist
const fs = require('fs');
const uploadsDir = path.join(__dirname, '..', 'uploads', 'videos');
const thumbnailsDir = path.join(__dirname, '..', 'uploads', 'thumbnails');
const dataDir = path.join(__dirname, '..', 'data');

[uploadsDir, thumbnailsDir, dataDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

app.use(cors());
app.use(express.json());

// Static files - videos and thumbnails
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API Routes
app.get('/api/videos', (req, res) => {
  try {
    const videos = getAllVideos();
    res.json(videos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch videos' });
  }
});

app.get('/api/videos/:id', (req, res) => {
  try {
    const video = getVideoById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }
    res.json(video);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch video' });
  }
});

// Upload routes
app.use('/api/upload', uploadRouter);

// Serve frontend
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));

// SPA-style routing - serve index.html for /v/:id and /upload
app.get('/v/:id', (req, res) => {
  res.sendFile(path.join(publicPath, 'video.html'));
});

app.get('/upload', (req, res) => {
  res.sendFile(path.join(publicPath, 'upload.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n📹 VidShare server running at http://localhost:${PORT}\n`);
});
