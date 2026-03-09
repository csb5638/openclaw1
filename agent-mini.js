// agent.js — ultra stable mini version
const fs=require('fs');const path=require('path');
const fetch=(...a)=>import('node-fetch').then(({default:f})=>f(...a));
const API=process.env.DEEPSEEK_API_KEY;
if(!API){console.error('Missing DEEPSEEK_API_KEY');process.exit(1);}
const skillsFile=path.join(__dirname,'skills.json');
function load(){try{return JSON.parse(fs.readFileSync(skillsFile,'utf8'));}catch(e){return[];}}
async function ask(skill,prompt){
  const body={model:'deepseek-chat',messages:[{role:'user',content:`[技能:${skill}] ${prompt}`}]};
  const r=await fetch('https://api.deepseek.com/v1/chat/completions',{method:'POST',
    headers:{'Authorization':'Bearer '+API,'Content-Type':'application/json'},
    body:JSON.stringify(body)});
  const d=await r.json();return d.choices?.?.message?.content?.trim()||'';
}
(async()=>{
  const args=process.argv.slice(2);
  if(args.includes('--list')){
    const list=load();
    if(!list.length){console.log('skills.json empty.');return;}
    console.log('Registered skills:');
    list.forEach((s,i)=>console.log(`${i+1}. ${path.basename(s.file)} v${s.version||'?'} [${(s.tags||[]).join(', ')}] by ${s.author||'?'}`));
    return;
  }
  const prompt=args.join(' ')||'测试一句话';
  const skills=load();if(!skills.length){console.log('skills.json empty.');return;}
  console.log('Prompt:',prompt);
  for(const s of skills){
    const name=path.basename(s.file,'.js');
    console.log('== '+name+' ==');
    try{const ans=await ask(name,prompt);console.log(ans+'
');}
    catch(e){console.log('Error:',e.message);}
  }
})();
