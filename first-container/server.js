const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 5000;

// list of cat images
const images = [
  'https://24.media.tumblr.com/tumblr_lstmtgYJVx1r4xjo2o1_500.jpg',
  'https://25.media.tumblr.com/tumblr_lyxvheqwhZ1r6b7kmo1_500.jpg',
  'https://25.media.tumblr.com/tumblr_m11oqlcb8s1r9qf7so1_500.jpg',
  'https://24.media.tumblr.com/qgIb8tERipvdnd9870HESxL3o1_500.jpg',
  'https://25.media.tumblr.com/tumblr_lparluSFjh1qij6yko1_500.jpg',
  'https://28.media.tumblr.com/tumblr_lh6z4gpRNB1qfyzelo1_500.jpg',
  'https://30.media.tumblr.com/tumblr_m3glwlj6J71r73wdao1_400.jpg',
];

const server = http.createServer((req, res) => {
  if (req.url === '/api/cat') {
    const url = images[Math.floor(Math.random() * images.length)];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ url }));
    return;
  }

  if (req.url === '/') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Internal server error');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(data);
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Listening on port ${port}`);
});
