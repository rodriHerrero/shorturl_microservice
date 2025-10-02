require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

const urlSchema = new mongoose.Schema({
  original_url: { type: String, required: true },
  short_url: Number
});

let URL;

URL = mongoose.model("URL", urlSchema);

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));
app.use(bodyParser.urlencoded({ extended: false }));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.post("/api/shorturl", (req, res) => {
  const originalUrl = req.body.url;

  if (!originalUrl.match(/^(http|https):\/\/[^ "]+$/)) {
    return res.json({ error: 'invalid url' });
  }

  URL.countDocuments({}, (err, count) => {
    if (err) return console.error(err);

    const newUrl = new URL({ original_url: originalUrl, short_url: count + 1 });
    newUrl.save((err, data) => {
      if (err) return console.error(err);
      res.json({ original_url: data.original_url, short_url: data.short_url });
    });
  });
});

app.get("/api/shorturl/:short_url", (req, res) => {
  const shortUrl = req.params.short_url;

  URL.findOne({ short_url: shortUrl }, (err, data) => {
    if (err) return console.error(err);
    if (data) {
      return res.redirect(data.original_url);
    } else {
      return res.json({ error: 'No short URL found for the given input' });
    }
  });
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
