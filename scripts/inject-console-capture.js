const fs = require('fs');
const path = require('path');

const consoleScript = `<script src="/dashboard-console-capture.js"></script>`;

function injectScript(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Check if script already injected
  if (content.includes('dashboard-console-capture.js')) {
    console.log(`✓ Script already injected in ${filePath}`);
    return;
  }

  // Inject before closing body tag
  if (content.includes('</body>')) {
    content = content.replace('</body>', `${consoleScript}\n</body>`);
    fs.writeFileSync(filePath, content);
    console.log(`✓ Injected console capture script into ${filePath}`);
  } else if (content.includes('</head>')) {
    // Fallback: inject in head if no body tag
    content = content.replace('</head>', `${consoleScript}\n</head>`);
    fs.writeFileSync(filePath, content);
    console.log(`✓ Injected console capture script into ${filePath} (in head)`);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      walkDir(filePath);
    } else if (file.endsWith('.html')) {
      injectScript(filePath);
    }
  });
}

// Main execution
const outputDir = path.join(__dirname, '..', '.next');

if (fs.existsSync(outputDir)) {
  console.log('Injecting console capture script into HTML files...');
  walkDir(outputDir);
  console.log('Done!');
} else {
  console.log('No .next directory found. Run build first.');
}