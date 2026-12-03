const http = require('http');
const fs = require('fs');
const net = require('net');
const path = require('path');

const port = process.env.PORT || 5000;
const redisHost = process.env.REDIS_HOST || 'redis';
const redisPort = Number(process.env.REDIS_PORT || 6379);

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

// minimal Redis client using the RESP protocol; supports replies that are a single line
function redisCommand(...args) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: redisHost, port: redisPort });
    let buffer = '';

    socket.setEncoding('utf8');
    socket.on('connect', () => {
      let payload = `*${args.length}\r\n`;
      for (const arg of args) {
        const value = String(arg);
        payload += `$${Buffer.byteLength(value)}\r\n${value}\r\n`;
      }
      socket.write(payload);
    });
    socket.on('data', (chunk) => {
      buffer += chunk;
      const end = buffer.indexOf('\r\n');
      if (end === -1) return;
      socket.end();

      const type = buffer[0];
      const value = buffer.slice(1, end);
      if (type === '-') reject(new Error(value));
      else if (type === ':') resolve(Number(value));
      else resolve(value);
    });
    socket.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.url !== '/') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  try {
    const url = images[Math.floor(Math.random() * images.length)];
    const count = await redisCommand('INCR', 'hits');
    const template = await fs.promises.readFile(path.join(__dirname, 'index.html'), 'utf8');
    const html = template.replace('{{url}}', url).replace('{{count}}', count);

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end('Internal server error');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Listening on port ${port}`);
});
