const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'assets', 'design');
const outputFile = path.join(__dirname, 'generated-design-data.js');

// Helper to convert "my-flyer-name" to "My Flyer Name"
function toTitleCase(str) {
    return str
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

let jsOutput = "// AUTO-GENERATED DESIGN DATA\n// Paste this into your design-projects.js file\n\nwindow.FLY_DESIGN_PROJECTS = [\n";

function scanDirectory(dir) {
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            // Only process known design folders
            const validFolders = ['logos', 'promotional', 'birthdays', 'campaigns', 'food', 'beauty-lifestyle', 'others'];
            if (validFolders.includes(item)) {
                const images = fs.readdirSync(fullPath).filter(file => {
                    const ext = path.extname(file).toLowerCase();
                    return ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext);
                });

                images.forEach(image => {
                    const id = path.parse(image).name;
                    const title = toTitleCase(id);
                    const relativePath = `assets/design/${item}/${image}`;
                    
                    jsOutput += `    {\n`;
                    jsOutput += `        id: '${id}',\n`;
                    jsOutput += `        title: '${title}',\n`;
                    jsOutput += `        category: '${item}',\n`;
                    jsOutput += `        image: '${relativePath}'\n`;
                    jsOutput += `    },\n`;
                });
            }
        }
    });
}

scanDirectory(baseDir);
jsOutput += "];\n";

fs.writeFileSync(outputFile, jsOutput);
console.log(`✅ Success! Open '${outputFile}' and copy the code into your design-projects.js file.`);