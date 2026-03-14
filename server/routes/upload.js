const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { insertVideo } = require('../database');

const router = express.Router();

// Configuration
const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const ALLOWED_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', '..', 'uploads', 'videos');
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp4';
    const videoId = uuidv4().replace(/-/g, '').slice(0, 12);
    cb(null, `${videoId}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(new Error('Invalid file type. Only MP4, WebM, and OGG videos are allowed.'), false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter
});

const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 500MB.' });
    }
  }
  if (err) {
    return res.status(400).json({ error: err.message || 'Upload failed' });
  }
  next();
};

router.post('/', (req, res, next) => {
  upload.single('video')(req, res, (err) => {
    if (err) return handleUploadError(err, req, res, next);
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file uploaded' });
    }

    const { title, description, username, thumbnailData } = req.body;

    if (!title || !username) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Title and username are required' });
    }

    const videoId = path.parse(req.file.filename).name;
    const fileUrl = `/uploads/videos/${req.file.filename}`;
    const uploadDate = new Date().toISOString();

    // Handle thumbnail - save base64 if provided
    let thumbnailUrl = '';
    if (thumbnailData) {
      const thumbDir = path.join(__dirname, '..', '..', 'uploads', 'thumbnails');
      const thumbPath = path.join(thumbDir, `${videoId}.jpg`);
      const base64Data = thumbnailData.replace(/^data:image\/\w+;base64,/, '');
      fs.writeFileSync(thumbPath, Buffer.from(base64Data, 'base64'));
      thumbnailUrl = `/uploads/thumbnails/${videoId}.jpg`;
    } else {
      thumbnailUrl = '/img/placeholder-thumb.svg';
    }

    const video = {
      video_id: videoId,
      title: title.trim(),
      description: (description || '').trim(),
      username: username.trim(),
      upload_date: uploadDate,
      file_url: fileUrl,
      thumbnail_url: thumbnailUrl,
      file_size: req.file.size
    };

    insertVideo(video);

    res.json({
      success: true,
      video_id: videoId,
      url: `/v/${videoId}`,
      video
    });
  } catch (err) {
    console.error('Upload error:', err);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      error: err.message || 'Upload failed',
      details: err.code === 'LIMIT_FILE_SIZE' ? 'File too large (max 500MB)' : undefined
    });
  }
});

module.exports = router;
