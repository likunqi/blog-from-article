const fs = require('fs');
const path = require('path');

const hues = [210, 260, 320, 180, 30, 340, 200, 280];
const hue1 = hues[Math.floor(Math.random() * hues.length)];
const hue2 = (hue1 + Math.floor(Math.random() * 60) + 20) % 360;

function h(hue, sat, light) {
  return 'hsl(' + hue + ',' + sat + '%,' + light + '%)';
}

const circles = [];
for (let i = 0; i < 5; i++) {
  const cx = 100 + Math.random() * 1300;
  const cy = 50 + Math.random() * 500;
  const r = 20 + Math.random() * 150;
  circles.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + h(hue2, 60, 75) + '" opacity="0.3"/>');
}

const angle = Math.floor(Math.random() * 360);

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="600" viewBox="0 0 1500 600">'
  + '<defs>'
  + '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(' + angle + ')">'
  + '<stop offset="0%" style="stop-color:' + h(hue1, 70, 55) + '"/>'
  + '<stop offset="100%" style="stop-color:' + h(hue2, 65, 60) + '"/>'
  + '</linearGradient>'
  + '</defs>'
  + '<rect width="1500" height="600" fill="url(#bg)"/>'
  + circles.join('')
  + '<text x="750" y="310" font-family="system-ui,-apple-system,sans-serif" font-size="52" font-weight="700" fill="white" text-anchor="middle" letter-spacing="2" opacity="0.95">Tech Blog</text>'
  + '<text x="750" y="370" font-family="system-ui,-apple-system,sans-serif" font-size="20" fill="white" text-anchor="middle" letter-spacing="4" opacity="0.7">BLOG · ARTICLE · NOTE</text>'
  + '</svg>';

const tmpDir = require('os').tmpdir();
const outFile = path.join(tmpDir, 'random-cover-' + Date.now() + '.svg');
fs.writeFileSync(outFile, svg, 'utf8');
console.log(outFile);
