import fs from 'node:fs/promises';
const config=JSON.parse(await fs.readFile(new URL('./config.json',import.meta.url),'utf8'));
const token=process.env.GITHUB_TOKEN;
if (!token) { console.log('GITHUB_TOKEN not set; leaving existing data unchanged.'); process.exit(0); }
async function graph(query,variables) {
  const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${token}`,'Content-Type':'application/json','User-Agent':'profile-cards'},body:JSON.stringify({query,variables})});
  const j=await r.json(); if(!r.ok||j.errors) throw Error(JSON.stringify(j.errors||j)); return j.data;
}
const query=`query($login:String!,$cursor:String){ user(login:$login){ login pullRequests{totalCount} issues{totalCount} followers{totalCount} contributionsCollection { totalCommitContributions contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } repositories(first:100,after:$cursor,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC) { totalCount pageInfo { hasNextPage endCursor } nodes { stargazerCount languages(first:20,orderBy:{field:SIZE,direction:DESC}) { edges { size node { name color } } } } } } }`;
try {
  let cursor=null,first=null,stars=0,languageMap={};
  do {const d=await graph(query,{login:config.username,cursor}); const u=d.user; if(!u) throw Error('GitHub user not found'); first??=u;
    for(const repo of u.repositories.nodes){ stars+=repo.stargazerCount; for(const l of repo.languages.edges){let e=languageMap[l.node.name]??={name:l.node.name,color:l.node.color||'#888888',bytes:0}; e.bytes+=l.size;} }
    cursor=u.repositories.pageInfo.hasNextPage?u.repositories.pageInfo.endCursor:null;
  } while(cursor);
  const data={sample:false,username:config.username,commits:first.contributionsCollection.totalCommitContributions,prs:first.pullRequests.totalCount,issues:first.issues.totalCount,stars,repos:first.repositories.totalCount,followers:first.followers.totalCount,totalContributions:first.contributionsCollection.contributionCalendar.totalContributions,days:first.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays),languages:Object.values(languageMap).sort((a,b)=>b.bytes-a.bytes)};
  await fs.mkdir(new URL('./data/',import.meta.url),{recursive:true}); await fs.writeFile(new URL('./data/github.json',import.meta.url),JSON.stringify(data,null,2)+'\n'); console.log('Fetched public GitHub data for',config.username);
} catch(e){console.error('Fetch failed:',e.message); process.exitCode=1;}
