import fs from 'node:fs/promises';import {execFileSync} from 'node:child_process';
const dir=new URL('./cards/',import.meta.url);let files=(await fs.readdir(dir)).filter(f=>f.endsWith('.svg'));let errors=0;
for(const f of files){try{execFileSync('python3',['-c','import sys,xml.etree.ElementTree as E; E.parse(sys.argv[1])',new URL(f,dir).pathname],{stdio:'pipe'});}catch(e){console.error('Invalid SVG:',f,e.stderr?.toString());errors++;}}
if(errors||!files.length)process.exit(1);console.log(`Validated ${files.length} SVG files.`);
