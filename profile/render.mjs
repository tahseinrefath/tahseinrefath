import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as icons from 'simple-icons';
const root=new URL('../',import.meta.url), config=JSON.parse(await fs.readFile(new URL('./config.json',import.meta.url),'utf8'));
let data;try{data=JSON.parse(await fs.readFile(new URL('./data/github.json',import.meta.url),'utf8'));if(data.username!==config.username)throw Error('different user');}catch{data={sample:true,days:[],languages:[]};}
const out=new URL('./cards/',import.meta.url); await fs.mkdir(out,{recursive:true});
const srcFont=await fs.readFile(new URL('../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff',import.meta.url));
const font=await subsetFont(srcFont, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?/\\|()[]{}+-_→↓&%#@\'"—–×•', {targetFormat:'woff'});
const font64=font.toString('base64');
const pal={dark:{bg:'#140A0B',border:'#2E1A1C',text:'#FBF3EC',sub:'#C1A4A0',grid:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E'],tile:'#201011'},light:{bg:'#FBF3EC',border:'#EAD3CC',text:'#1E0B0C',sub:'#745550',grid:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10'],tile:'#F8EAE4'}};
const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rect=(x,y,w,h,fill,rx=3,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const text=(x,y,s,size=17,fill='currentColor',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${escape(s)}</text>`;
const sq=(x,y,size,fill,i=0)=>rect(x,y,size,size,fill,2,`class="pop" style="animation-delay:${(i%28)*0.045}s"`);
const heading=(t,p,index,meta='')=>`${sq(32,30,10,p.grid[3],index)}${text(54,40,t,16,p.text,'font-weight="bold"')}${text(Math.max(180, 54+t.length*10+22),40,meta,13,p.sub)}`;
function svg(w,h,p,content){return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><style>@font-face{font-family:JetBrains;src:url(data:font/woff;base64,${font64}) format('woff')}text{font-family:JetBrains,monospace}.pop{animation:reveal 12s both infinite}@keyframes reveal{0%{opacity:0}17%,87%{opacity:1}97%,100%{opacity:0}}@media(prefers-reduced-motion:reduce){.pop{animation:none;opacity:1}}</style>${rect(0.5,0.5,w-1,h-1,p.bg,16,`stroke="${p.border}"`)}${content}</svg>`}
async function write(name,w,h,p,content,theme){await fs.writeFile(new URL(`${name}-${theme}.svg`,out),svg(w,h,p,content));}
const glyphs={T:['11111','00100','00100','00100','00100','00100','00100'],A:['01110','10001','10001','11111','10001','10001','10001'],H:['10001','10001','10001','11111','10001','10001','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],I:['11111','00100','00100','00100','00100','00100','11111'],N:['10001','11001','11001','10101','10011','10011','10001']};
let avatar=null;for(const fn of ['avatar.jpg','avatar.png']){try{avatar=await sharp(fileURLToPath(new URL(`./${fn}`,import.meta.url))).rotate().resize(40,40,{fit:'cover',position:'attention'}).greyscale().raw().toBuffer();break}catch{}}
const dayList=(data.days||[]).sort((a,b)=>a.date.localeCompare(b.date));
function streaks(days){let longest=0,run=0,bestEnd='',current=0;let prev=null;for(const d of days){let dt=Date.parse(d.date+'T00:00:00Z');if(d.contributionCount>0){run=prev===dt-86400000?run+1:1;if(run>longest){longest=run;bestEnd=d.date;}prev=dt;}else{run=0;prev=null;}}let last=days.at(-1), today=new Date().toISOString().slice(0,10),yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10); if(last && (last.date===today || last.date===yesterday)){if(last.contributionCount>0)current=run;else if(last.date===today){let i=days.length-2;while(i>=0 && days[i].contributionCount>0){current++;i--;}}}return{current,longest,bestEnd};}
const st=streaks(dayList);
const iconNames={'Python':'siPython','Flask':'siFlask','JavaScript':'siJavascript','HTML':'siHtml5','CSS':'siCss','React.js':'siReact','MySQL':'siMysql','SQL':'siMysql','Power BI':'siPowerbi','MS Excel':'siMicrosoftexcel','R Programming':'siR','Pandas':'siPandas','NumPy':'siNumpy','Git':'siGit','GitHub':'siGithub','REST APIs':null,'LinkedIn':null,'Portfolio':null,'Email':null,'Instagram':'siInstagram'};
const icon=(name,x,y,size,p)=>{let ic=icons[iconNames[name]];return ic?`<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${p.grid[3]}" d="${ic.path}"/></svg>`:`${rect(x,y,size,size,p.grid[2],4)}${text(x+size/2,y+size*.7,name==='Email'?'@':name[0],size*.55,p.text,'text-anchor="middle" font-weight="bold"')}`};
const wrap=(s,max)=>{let lines=[''];for(const word of s.split(' ')){let i=lines.length-1;if((lines[i]+' '+word).trim().length>max)lines.push(word);else lines[i]=(lines[i]+' '+word).trim()}return lines;};
for(const theme of ['dark','light']){
 const p=pal[theme]; let c='';
 // Header
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){let shade=0;if(avatar){let l=avatar[y*40+x];shade=Math.max(0,Math.min(4,Math.floor((255-l)/52)));}else{const dx=x-19.5,dy=y-19.5;shade=(dx*dx+dy*dy<250 && (x+y)%7<2)?1:0;}c+=sq(38+x*7,45+y*7,5.6,p.grid[shade],x+y);}
 if(!avatar)c+=text(178,355,'ADD YOUR PHOTO',12,p.sub,'text-anchor="middle"');
 const nm=config.name.toUpperCase().slice(0,8);const cell=15;let startX=373;
 for(let y=0;y<7;y++)for(let x=0;x<nm.length*6-1;x++){let on=glyphs[nm[Math.floor(x/6)]]?.[y]?.[x%6]==='1';c+=sq(startX+x*cell,75+y*cell,12,on?p.grid[3]:p.grid[0],x+y)}
 c+=text(374,246,config.fullName,23,p.text,'font-weight="bold"')+text(374,282,config.role,17,p.text)+sq(374,311,9,p.grid[3])+text(393,320,config.location+'  /  '+config.education,14,p.sub);
 await write('header',1280,380,p,c,theme);
 // About
 const aboutStep=46,aboutStart=104,aboutLast=aboutStart+Math.max(0,config.about.length-1)*aboutStep;
 c=heading('about',p,0,'git log --graph');c+=rect(40,92,3,Math.max(40,aboutLast-92),p.grid[2],1);
 config.about.forEach((msg,i)=>{let y=aboutStart+i*aboutStep;let hash=crypto.createHash('sha1').update(msg).digest('hex').slice(0,7);c+=sq(35,y-9,13,p.grid[3],i*5)+text(70,y,hash,14,p.sub)+text(155,y,i===0?'(HEAD → main)':'',14,p.grid[3])+text(i===0?305:155,y,msg,16,p.text)});
 c+=text(35,aboutLast+45,config.highlights.join('   /   '),13,p.sub); await write('about',1280,aboutLast+80,p,c,theme);
 // Stack
 c=heading('stack',p,0,'16 tools / one toolkit');let items=config.stack.slice(0,16); items.forEach((name,i)=>{let x=32+(i%8)*152,y=76+Math.floor(i/8)*125;c+=rect(x,y,138,110,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*.06}s"`)+icon(name,x+53,y+19,32,p)+text(x+69,y+91,name,12,p.text,'text-anchor="middle"');});await write('stack',1280,352,p,c,theme);
 // Skill Levels Bar Chart
 const skills=config.skillLevels||[];
 if(skills.length){
  const rows=Math.ceil(skills.length/2),rowH=46,startY=80,chartH=startY+rows*rowH+44;
  c=heading('skill levels',p,0,'proficiency chart / core & currently learning');
  skills.forEach((s,i)=>{
   const col=Math.floor(i/rows),row=i%rows,x0=col===0?36:664,y=startY+row*rowH;
   const filled=Math.round(s.level/5),fill=s.tier==='learning'?p.grid[2]:p.grid[3];
   c+=text(x0,y+13,s.name,14,p.text,'font-weight="bold"')+text(x0+575,y+13,`${s.level}%`,14,p.sub,'text-anchor="end"');
   for(let b=0;b<20;b++)c+=rect(x0+b*29,y+22,24,9,b<filled?fill:p.grid[0],2,`class="pop" style="animation-delay:${((i+b)%28)*0.035}s"`);
  });
  const ly=startY+rows*rowH+18;
  c+=sq(36,ly-10,10,p.grid[3],0)+text(54,ly,'Core Skills',12,p.sub)+sq(165,ly-10,10,p.grid[2],1)+text(183,ly,'Beginner / Currently Learning',12,p.sub)+text(1240,ly,'*Based on project & coursework experience',12,p.sub,'text-anchor="end"');
  await write('skills-chart',1280,chartH,p,c,theme);
 }
 // AI Workflow (Human-in-the-Loop)
 const aiw=config.aiWorkflow;
 if(aiw&&aiw.steps?.length){
  c=heading('ai workflow',p,0,'human-in-the-loop / prompt → build → verify');
  c+=text(36,84,aiw.tagline,17,p.text,'font-weight="bold"');
  aiw.steps.forEach((st,i)=>{
   const x=36+i*307,y=108,w=285,h=168;
   c+=rect(x,y,w,h,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*0.08}s"`);
   c+=sq(x+18,y+20,10,p.grid[3],i*3)+text(x+36,y+30,`${st.num}  ${st.title}`,13,p.text,'font-weight="bold"');
   st.points.forEach((pt,j)=>{c+=sq(x+18,y+58+j*32,6,p.grid[2],i+j)+text(x+34,y+65+j*32,pt,13,p.sub);});
   if(i<aiw.steps.length-1)c+=text(x+w+11,y+90,'→',16,p.grid[3],'text-anchor="middle" font-weight="bold"');
  });
  c+=text(36,308,aiw.footer,13,p.sub);
  await write('ai-workflow',1280,334,p,c,theme);
 }
 // Plan 1: Architecture Blueprint (How I Build)
 const arch=config.architecture;
 if(arch&&arch.columns?.length){
  c=heading('how i build',p,0,'architecture / end-to-end systems');
  arch.columns.forEach((col,i)=>{
   const x=36+i*410,y=74,w=388,h=204;
   c+=rect(x,y,w,h,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*0.08}s"`);
   c+=sq(x+18,y+20,10,p.grid[3],i*3)+text(x+36,y+30,col.title,13,p.text,'font-weight="bold"');
   col.layers.forEach((ly,j)=>{
    const lyY=y+54+j*48;
    c+=rect(x+18,lyY,w-36,32,p.bg,6,`stroke="${p.border}"`)+text(x+w/2,lyY+21,ly,13,j===1?p.text:p.sub,'text-anchor="middle"');
    if(j<col.layers.length-1)c+=text(x+w/2,lyY+45,'↓',12,p.grid[3],'text-anchor="middle" font-weight="bold"');
   });
  });
  c+=text(36,308,arch.footer,13,p.sub);
  await write('architecture',1280,334,p,c,theme);
 }
 // Plan 2: Milestones Timeline
 const ms=config.milestones||[];
 if(ms.length){
  c=heading('milestones',p,0,'education, internship & research / 2024 — 2026');
  c+=rect(54,96,1172,3,p.grid[2],1);
  ms.forEach((m,i)=>{
   const x=36+i*410,y=118,w=388,h=158;
   c+=sq(x+18,91,13,p.grid[3],i*5)+text(x+40,83,m.year,16,p.text,'font-weight="bold"');
   c+=rect(x,y,w,h,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*0.08}s"`);
   m.items.forEach((it,j)=>{c+=sq(x+18,y+32+j*42,7,p.grid[2],i+j)+text(x+35,y+39+j*42,it,13,p.text);});
  });
  await write('timeline',1280,304,p,c,theme);
 }
 // Plan 4: Project Impact & Outcomes
 const imps=config.projectImpacts||[];
 if(imps.length){
  c=heading('project impact',p,0,'outcomes & real-world results');
  imps.forEach((im,i)=>{
   const x=36+i*307,y=74,w=285,h=142;
   c+=rect(x,y,w,h,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*0.07}s"`);
   c+=sq(x+18,y+20,10,p.grid[3],i*3)+text(x+36,y+30,`0${i+1}  ${im.name}`,13,p.text,'font-weight="bold"');
   wrap(im.impact,32).slice(0,3).forEach((ln,j)=>{c+=text(x+18,y+64+j*24,ln,13,p.sub);});
  });
  await write('project-impact',1280,242,p,c,theme);
 }
 // Plan 3: Recruiter Quick-Scan (Open to Work)
 const rec=config.recruiter;
 if(rec){
  c=heading('open to work',p,0,'recruiter quick-scan / immediate joiner');
  const boxes=[['STATUS',rec.status],['TARGET ROLES',rec.roles],['PREFERRED LOCATIONS',rec.locations],['BASE & CONTACT',rec.contact]];
  boxes.forEach(([k,v],i)=>{
   const col=i%2,row=Math.floor(i/2),x=36+col*614,y=74+row*80,w=594,h=66;
   c+=rect(x,y,w,h,p.tile,10,`stroke="${p.border}" class="pop" style="animation-delay:${i*0.06}s"`);
   c+=sq(x+18,y+18,8,p.grid[3],i)+text(x+34,y+26,k,11,p.sub,'font-weight="bold"')+text(x+18,y+49,v,14,p.text,'font-weight="bold"');
  });
  await write('recruiter',1280,252,p,c,theme);
 }
 // Stats
 c=heading('stats',p,0,data.sample?'Sample data · awaiting GitHub':'public GitHub data');let stats=[['COMMITS',data.commits],['PRs',data.prs],['ISSUES',data.issues],['STARS',data.stars],['REPOS',data.repos]];
 stats.forEach(([n,v],i)=>{let x=56+i*113;let height=v==null?0:Math.max(1,Math.round(Math.log10(v+1)*3));height=Math.min(12,height);for(let j=0;j<12;j++)c+=sq(x,260-j*14,30,j<height?p.grid[3]:p.grid[0],i+j);c+=text(x+15,75,v==null?'—':String(v),18,p.text,'text-anchor="middle" font-weight="bold"')+text(x+15,299,n,10,p.sub,'text-anchor="middle"')});await write('stats',630,330,p,c,theme);
 // Languages
 c=heading('languages',p,0,data.sample?'Sample data · awaiting GitHub':'bytes across public owned repositories');let langs=(data.languages||[]).filter(x=>x.bytes>0);let sum=langs.reduce((a,l)=>a+l.bytes,0);let top=langs.slice(0,4),other=langs.slice(4).reduce((a,l)=>a+l.bytes,0);if(other)top.push({name:'Other',bytes:other});let buckets=[]; if(sum){let raw=top.map(l=>l.bytes/sum*100);let nums=raw.map(Math.floor);let remaining=100-nums.reduce((a,b)=>a+b,0);let rank=raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);for(let i=0;i<remaining;i++)nums[rank[i][1]]++;top.forEach((l,i)=>{l.pct=nums[i];for(let k=0;k<nums[i];k++)buckets.push(i)});}
 let shades=[p.grid[3],p.grid[4],p.grid[2],p.grid[1],p.sub]; for(let i=0;i<100;i++)c+=sq(42+(i%10)*19,83+Math.floor(i/10)*19,15,buckets[i]==null?p.grid[0]:shades[buckets[i]],i);top.forEach((l,i)=>{let y=107+i*37;c+=sq(285,y-11,12,shades[i],i)+text(306,y,l.name,15,p.text)+text(578,y,`${l.pct}%`,15,p.sub,'text-anchor="end"')});if(!sum)c+=text(285,112,'No data fetched yet',14,p.sub);await write('languages',630,330,p,c,theme);
 // Streak, positions aligned by calendar weeks, may be up to 54 columns
 c=heading('contributions',p,0,data.sample?'Sample data · awaiting GitHub':'last year / public contributions');let days=dayList.slice(-371),w=20; for(let i=0;i<371;i++){let d=days[i],value=d?.contributionCount||0;let lvl=value===0?0:value<3?1:value<6?2:value<10?3:4; c+=sq(36+Math.floor(i/7)*w,86+(i%7)*w,15,p.grid[lvl],i);}
 c+=text(36,280,'Less',12,p.sub);for(let i=0;i<5;i++)c+=sq(85+i*19,269,14,p.grid[i],i);c+=text(190,280,'More',12,p.sub);
 c+=text(36,333,'CONTRIBUTIONS',12,p.sub)+text(36,370,data.sample?'—':String(data.totalContributions??'—'),25,p.text)+text(315,333,'CURRENT STREAK',12,p.sub)+text(315,370,data.sample?'—':`${st.current} days`,25,p.text)+text(625,333,'LONGEST STREAK',12,p.sub)+text(625,370,data.sample?'—':`${st.longest} days`,25,p.text);if(!data.sample&&st.bestEnd)c+=text(625,397,'Ends '+st.bestEnd,12,p.sub);await write('streak',1280,425,p,c,theme);
 // Heading and projects
 c=heading('projects',p,0,'selected work / 2024 — 2026')+text(32,100,'Things built to solve real problems.',22,p.text);await write('projects-heading',1280,135,p,c,theme);

 for(let i=0;i<config.projects.length;i++){let pr=config.projects[i];c=heading('project / 0'+(i+1),p,0,pr.url?'open project ↗':'link coming soon');let titleLines=wrap(pr.name,29);titleLines.forEach((line,j)=>{c+=text(32,100+j*27,line,21,p.text,'font-weight="bold"')});let y=titleLines.length>1?162:148;wrap(pr.description,50).slice(0,3).forEach((line,j)=>{c+=text(32,y+j*24,line,14,p.sub)});let tags=[pr.language,...pr.tags].filter(Boolean).join('   /   ');c+=sq(32,237,9,p.grid[3],i)+text(50,246,tags||'Selected project',12,p.text);await write(`project-${i+1}`,630,275,p,c,theme)}
 // Certificates
 const certs=config.certificates||[];
 if(certs.length){
  c=heading('certificates',p,0,'verified credentials / 2024 — 2026')+text(32,100,'Courses, training and technical fest awards.',22,p.text);await write('certificates-heading',1280,135,p,c,theme);
  for(let i=0;i<certs.length;i++){let cert=certs[i];c=heading('cert / 0'+(i+1),p,i,cert.url?'verify ↗':cert.date);let titleLines=wrap(cert.name,29);titleLines.forEach((line,j)=>{c+=text(32,100+j*27,line,21,p.text,'font-weight="bold"')});let y=titleLines.length>1?162:148;wrap(cert.issuer,50).slice(0,3).forEach((line,j)=>{c+=text(32,y+j*24,line,14,p.sub)});let meta=[cert.date,cert.detail].filter(Boolean).join('   /   ');c+=sq(32,237,9,p.grid[3],i)+text(50,246,meta||'Certificate',12,p.text);await write(`cert-${i+1}`,630,275,p,c,theme)}
 }
 for(let i=0;i<config.links.length;i++){let l=config.links[i];c=icon(l.label,24,24,22,p)+text(58,41,l.label,15,p.text,'font-weight="bold"')+text(230,41,l.url?'↗':'—',15,p.sub,'text-anchor="end"');await write(`link-${i+1}`,250,72,p,c,theme)}
 c=heading('terminal',p,0,'profile / connected')+text(32,96,'$ git push origin main',18,p.text);for(let i=0;i<42;i++)c+=sq(32+i*18,123,13,p.grid[i<38?3:1],i);c+=text(32,183,'Everything up-to-date',15,p.sub)+text(1240,183,'BUILD  /  LEARN  /  REPEAT',12,p.sub,'text-anchor="end"');await write('footer',1280,215,p,c,theme);
}
const pic=(name,alt,width='100%')=>`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">\n  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg">\n  <img alt="${escape(alt)}" src="profile/cards/${name}-dark.svg" width="${width}">\n</picture>`;
let md=`<!-- Generated by profile/render.mjs. Edit profile/config.json instead. -->\n\n${pic('header','Tahsein Refath M — Software Developer, Python Developer and Data Analyst')}\n\n${pic('about','About Tahsein, shown as a git log')}\n\n${pic('stack','Technical stack: '+config.stack.join(', '))}\n\n${(config.skillLevels||[]).length?pic('skills-chart','Skill levels bar chart')+'\n\n':''}${config.architecture?pic('architecture','How I build: full-stack, data analytics and AI')+'\n\n':''}${config.aiWorkflow?pic('ai-workflow','AI workflow: prompt, build, review and own')+'\n\n':''}${(config.milestones||[]).length?pic('timeline','Education, internship and research milestones 2024-2026')+'\n\n':''}${pic('stats','GitHub public statistics; sample placeholder when unavailable','49%')} ${pic('languages','Programming languages by repository bytes; sample placeholder when unavailable','49%')}\n\n${pic('streak','Contribution activity and streak over the last year')}\n\n${pic('projects-heading','Selected projects')}\n\n`;
for(let i=0;i<config.projects.length;i++){const p=config.projects[i],image=pic(`project-${i+1}`,p.name+': '+p.description,'49%');md+=p.url?`<a href="${escape(p.url)}">\n${image}\n</a>`:image;md+=i%2?'\n\n':'\n';}
if((config.projectImpacts||[]).length){
 md+=`\n${pic('project-impact','Project impact and real-world outcomes')}\n\n`;
}
const certs=config.certificates||[];
if(certs.length){
 md+=`\n${pic('certificates-heading','Certificates and awards')}\n\n`;
 for(let i=0;i<certs.length;i++){const cert=certs[i],image=pic(`cert-${i+1}`,cert.name+' — '+cert.issuer,'49%');md+=cert.url?`<a href="${escape(cert.url)}">\n${image}\n</a>`:image;md+=i%2?'\n\n':'\n';}
}
if(config.recruiter){
 md+=`\n${pic('recruiter','Open to work: Immediate Joiner — Chennai, Bangalore, Coimbatore')}\n\n`;
}
const activeLinks=config.links.filter(l=>l.url);
const linkW=activeLinks.length===5?'19%':'23%';
md+='\n';for(let i=0;i<config.links.length;i++){let l=config.links[i];if(!l.url)continue;md+=`<a href="${escape(l.url)}">\n${pic(`link-${i+1}`,l.label,linkW)}\n</a>\n`;}
md+=`\n${pic('footer','Git push: Everything up-to-date')}\n`;
await fs.writeFile(new URL('README.md',root),md);
console.log(`Rendered ${config.projects.length} projects for both themes. ${data.sample?'No GitHub data; placeholder cards clearly marked.':'Real GitHub data used.'} ${avatar?'Photo loaded.':'Add profile/avatar.jpg for a portrait.'}`);
