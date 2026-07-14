const https = require('https');
const url = 'https://beauty.likunqi.top/api/v1/upload-random?count=1';
https.get(url, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      if (json.success && json.data && json.data.length > 0) {
        console.log(json.data[0].url);
      } else {
        console.error('API returned no data:', data);
        process.exit(1);
      }
    } catch(e) {
      console.error('Parse error:', e.message);
      process.exit(1);
    }
  });
}).on('error', (e) => {
  console.error('Request error:', e.message);
  process.exit(1);
});
