require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// static serving for descriptors and videos
app.use('/descriptors', express.static(path.join(__dirname, 'public', 'descriptors')));
app.use('/videos', express.static(path.join(__dirname, 'public', 'videos')));

// connect db
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Mongo connected'))
  .catch(err => console.error(err));

// routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/markers', require('./routes/markers'));

// in production, you can serve client build from server/public (optional)
app.use('/', express.static(path.join(__dirname, '..', 'client', 'build')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server started on', PORT));
