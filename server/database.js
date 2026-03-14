const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const dbPath = path.join(dataDir, 'vidshare.db');

const db = new Database(dbPath);

// Create videos table
db.exec(`
  CREATE TABLE IF NOT EXISTS videos (
    video_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    username TEXT NOT NULL,
    upload_date TEXT NOT NULL,
    file_url TEXT NOT NULL,
    thumbnail_url TEXT,
    file_size INTEGER
  )
`);

function getAllVideos() {
  const stmt = db.prepare(`
    SELECT video_id, title, description, username, upload_date, file_url, thumbnail_url 
    FROM videos 
    ORDER BY upload_date DESC
  `);
  return stmt.all();
}

function getVideoById(videoId) {
  const stmt = db.prepare(`
    SELECT * FROM videos WHERE video_id = ?
  `);
  return stmt.get(videoId);
}

function insertVideo(video) {
  const stmt = db.prepare(`
    INSERT INTO videos (video_id, title, description, username, upload_date, file_url, thumbnail_url, file_size)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    video.video_id,
    video.title,
    video.description || '',
    video.username,
    video.upload_date,
    video.file_url,
    video.thumbnail_url || '',
    video.file_size || 0
  );
}

module.exports = {
  db,
  getAllVideos,
  getVideoById,
  insertVideo
};
