const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(publicDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Replace anything between <style> and </style> including the tags
  content = content.replace(/<style>[\s\S]*?<\/style>/gi, '');
  
  fs.writeFileSync(filePath, content);
  console.log(`Stripped styles from ${file}`);
});
