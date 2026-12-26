const fs = require('node:fs');
const file = 'TFI-Banisa-free.html';
const marker = '<!-- FILM_INDEX -->';
const home = fs.readFileSync(file,'utf8');
if (!home.includes(marker)) throw Error('Missing film index marker');
const code = fs.readFileSync('verify.js','utf8').replace(/^\uFEFF/,'').split('if (typeof module')[0];
const records = JSON.stringify(require('./films.json')).replace(/</g,'\\u003c');
fs.writeFileSync(file,home.split(marker)[0]+marker+'\n<script>\n'+code+'verifyMovie.records = '+records+';\n</script></body></html>');
