(function(){
  const { PDFDocument } = PDFLib;
  const PW=1296, PH=1728; // 18x24in @72pt
  const byPanel={}, byColl={};
  (window.DD26||[]).forEach(c=>{ byColl[c.code]=c; c.frames.forEach(f=>byPanel[f.slug]=f); });
  const toast=document.getElementById('toast');
  let toastTimer;
  function say(msg,persist){ toast.textContent=msg; toast.style.display='block'; if(toastTimer)clearTimeout(toastTimer); if(!persist)toastTimer=setTimeout(()=>toast.style.display='none',2600); }
  async function fetchBytes(url){ const r=await fetch(url); if(!r.ok) throw new Error('fetch '+url+' '+r.status); return new Uint8Array(await r.arrayBuffer()); }
  async function buildPDF(ids, filename, label){
    const doc=await PDFDocument.create();
    for(let i=0;i<ids.length;i++){
      say('Building '+label+' — page '+(i+1)+'/'+ids.length+'…',true);
      const bytes=await fetchBytes('assets/posters_hi/'+ids[i]+'.jpg');
      const img=await doc.embedJpg(bytes);
      const page=doc.addPage([PW,PH]);
      const s=Math.max(PW/img.width, PH/img.height); // cover = full bleed
      const w=img.width*s, h=img.height*s;
      page.drawImage(img,{x:(PW-w)/2,y:(PH-h)/2,width:w,height:h});
    }
    const out=await doc.save();
    const blob=new Blob([out],{type:'application/pdf'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click();
    setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000);
    say(filename+' ready ✓');
  }
  async function handle(btn, ids, filename, label){
    if(!ids.length){say('No posters');return;}
    const old=btn.innerHTML; btn.disabled=true;
    try{ await buildPDF(ids, filename, label); }
    catch(e){ say('Error: '+e.message); console.error(e); }
    finally{ btn.disabled=false; btn.innerHTML=old; }
  }
  document.addEventListener('click',e=>{
    const p=e.target.closest('button[data-panel]');
    const c=e.target.closest('button[data-coll]');
    if(p){ const f=byPanel[p.dataset.panel]; handle(p, f.uniq, f.slug+'.pdf', f.title); }
    else if(c){ const col=byColl[c.dataset.coll]; handle(c, col.uniq, 'DD26_'+col.code+'_all-posters.pdf', col.name); }
  });
})();
