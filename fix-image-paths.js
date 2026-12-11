const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'assets', 'design');
const dataFile = path.join(__dirname, 'design-projects.js');

// Read the current design-projects.js
let content = fs.readFileSync(dataFile, 'utf8');

// Extract all image paths from the file
const imageRegex = /image:\s*['"]([^'"]+)['"]/g;
const matches = [...content.matchAll(imageRegex)];

console.log(`Found ${matches.length} image references in design-projects.js\n`);

let fixed = 0;
let notFound = 0;

matches.forEach((match) => {
    const oldPath = match[1];
    // Convert to filesystem path
    const fsPath = path.join(__dirname, oldPath.replace(/\//g, path.sep));
    
    // Check if file exists
    if (fs.existsSync(fsPath)) {
        const stat = fs.statSync(fsPath);
        if (stat.size < 2048) {
            console.log(`⚠️  ${oldPath} - EXISTS but suspiciously small (${(stat.size / 1024).toFixed(1)} KB) - likely corrupt`);
            notFound++;
        } else {
            console.log(`✅ ${oldPath} - OK (${(stat.size / 1024).toFixed(1)} KB)`);
        }
    } else {
        console.log(`❌ ${oldPath} - NOT FOUND`);
        
        // Try to find a similar file in the same directory
        const dir = path.dirname(fsPath);
        const baseName = path.basename(oldPath, path.extname(oldPath));
        
        if (fs.existsSync(dir)) {
            const files = fs.readdirSync(dir);
            const similar = files.find(f => 
                f.toLowerCase().includes(baseName.toLowerCase().split('-')[0]) ||
                f.toLowerCase().split('.')[0].includes(baseName.toLowerCase().split('-')[0])
            );
            
            if (similar) {
                const newPath = path.join(path.dirname(oldPath), similar).replace(/\\/g, '/');
                console.log(`   → Found similar: ${newPath}`);
                content = content.replace(oldPath, newPath);
                fixed++;
            } else {
                console.log(`   → No similar file found in ${dir}`);
                notFound++;
            }
        } else {
            console.log(`   → Directory doesn't exist: ${dir}`);
            notFound++;
        }
    }
});

if (fixed > 0) {
    fs.writeFileSync(dataFile, content);
    console.log(`\n✅ Fixed ${fixed} paths in design-projects.js`);
}

console.log(`\nSummary: ${matches.length - notFound} OK, ${fixed} fixed, ${notFound} still missing`);
console.log('\n→ Refresh your browser to see the changes.');