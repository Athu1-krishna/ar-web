const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const uuid = require('uuid').v4;
const Marker = require('../models/Marker');
const auth = require('../middleware/auth');

// storage for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'image') cb(null, 'uploads/images');
    else if (file.fieldname === 'video') cb(null, 'uploads/videos');
    else if (file.fieldname === 'descriptors') cb(null, 'uploads/descriptors');
    else cb(null, 'uploads/others');
  },
  filename: (req, file, cb) => {
    const safe = uuid() + path.extname(file.originalname);
    cb(null, safe);
  }
});
const upload = multer({ storage });

// 1) Upload descriptors + video (Recommended)
router.post('/upload-descriptors', auth, upload.fields([{ name: 'descriptors', maxCount: 10 }, { name: 'video', maxCount: 1 }]), async (req, res) => {
  try {
    const name = req.body.name;
    if (!name) return res.status(400).json({ error: 'name required' });

    // create descriptors dir
    const destDir = path.join(__dirname, '..', 'public', 'descriptors', name);
    fs.mkdirSync(destDir, { recursive: true });

    // move uploaded descriptor files into destDir
    const files = req.files['descriptors'] || [];
    files.forEach(f => {
      const target = path.join(destDir, path.basename(f.path));
      fs.copyFileSync(f.path, target);
    });

    // move video to public/videos
    const videoFile = req.files['video']?.[0];
    if (!videoFile) return res.status(400).json({ error: 'video required' });
    const videosDir = path.join(__dirname, '..', 'public', 'videos');
    fs.mkdirSync(videosDir, { recursive: true });
    const newVideoName = `${name}${path.extname(videoFile.originalname)}`;
    const targetVideoPath = path.join(videosDir, newVideoName);
    fs.copyFileSync(videoFile.path, targetVideoPath);

    // Save mapping in DB
    const videoUrl = `/videos/${newVideoName}`;
    const descriptorPath = `/descriptors/${name}`; // a-nft expects prefix

    const marker = new Marker({ name, videoUrl, descriptorPath });
    await marker.save();

    res.json({ ok: true, marker });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// 2) Upload image + video and run server-side NFT generator (optional)
router.post('/upload-image', auth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), async (req, res) => {
  try {
    const name = req.body.name;
    const imageFile = req.files['image']?.[0];
    const videoFile = req.files['video']?.[0];
    if (!name || !imageFile || !videoFile) return res.status(400).json({ error: 'name,image,video required' });

    // attempt to run NFT generator if directory exists
    const generatorDir = path.join(__dirname, 'nft-marker-creator');
    if (!fs.existsSync(generatorDir)) {
      return res.status(400).json({ error: 'NFT generator not installed on server. Upload descriptors instead or install generator under server/nft-marker-creator' });
    }

    // generator CLI (this command may change depending on generator) - adjust if needed
    const imagePath = path.join(process.cwd(), imageFile.path);
    const cmd = `node app.js -i ${imagePath}`;

    exec(cmd, { cwd: generatorDir, maxBuffer: 1024 * 1024 * 10 }, async (err, stdout, stderr) => {
      if (err) {
        console.error('generator error', err, stderr);
        return res.status(500).json({ error: 'NFT generator failed', details: stderr || err.message });
      }

      // generator outputs files in its output directory or cwd. We'll try to find .fset/.fset3/.iset files
      const base = path.basename(imageFile.originalname, path.extname(imageFile.originalname));
      const searchDirs = [generatorDir, path.join(generatorDir, 'output'), path.join(generatorDir, 'dist')];
      let foundFiles = [];
      for (const sd of searchDirs) {
        if (!fs.existsSync(sd)) continue;
        const items = fs.readdirSync(sd);
        for (const it of items) {
          if (it.startsWith(base) && (it.endsWith('.fset') || it.endsWith('.fset3') || it.endsWith('.iset'))) {
            foundFiles.push(path.join(sd, it));
          }
        }
      }

      if (foundFiles.length < 3) {
        return res.status(500).json({ error: 'could not find generated descriptor files. Check generator output.' });
      }

      // move descriptor files to public/descriptors/name
      const destDir = path.join(__dirname, '..', 'public', 'descriptors', name);
      fs.mkdirSync(destDir, { recursive: true });
      for (const f of foundFiles) {
        fs.copyFileSync(f, path.join(destDir, path.basename(f)));
      }

      // move video
      const videosDir = path.join(__dirname, '..', 'public', 'videos');
      fs.mkdirSync(videosDir, { recursive: true });
      const newVideoName = `${name}${path.extname(videoFile.originalname)}`;
      const targetVideoPath = path.join(videosDir, newVideoName);
      fs.copyFileSync(videoFile.path, targetVideoPath);

      const videoUrl = `/videos/${newVideoName}`;
      const descriptorPath = `/descriptors/${name}`;
      const marker = new Marker({ name, videoUrl, descriptorPath });
      await marker.save();

      res.json({ ok: true, marker });
    });
  } catch (e) { console.error(e); res.status(500).json({ error: e.message }); }
});

// mapping endpoint used by the viewer
router.get('/map/:name', async (req, res) => {
  const name = req.params.name;
  const m = await Marker.findOne({ name });
  if (!m) return res.status(404).json({ error: 'not found' });
  res.json({ videoUrl: m.videoUrl, descriptorPath: m.descriptorPath, name: m.name });
});

// list all markers (admin)
router.get('/', auth, async (req, res) => {
  const items = await Marker.find().sort({ createdAt: -1 });
  res.json(items);
});

module.exports = router;
