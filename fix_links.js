const fs = require('fs');
const path = require('path');
const publicDir = path.join(__dirname, 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));
files.forEach(file => {
  const filePath = path.join(publicDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  if (!content.includes('style.css')) {
    content = content.replace('</head>', '    <link rel="stylesheet" href="style.css">\n</head>');
    fs.writeFileSync(filePath, content);
    console.log(`Added style.css to ${file}`);
  }
});
