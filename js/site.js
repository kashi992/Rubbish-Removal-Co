// Rubbish Removal Co: site behaviour. No libraries.
{
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const store={get(){try{return JSON.parse(sessionStorage.getItem('rrc-items')||'[]')}catch{return[]}},set(v){try{sessionStorage.setItem('rrc-items',JSON.stringify(v))}catch{}}};

  // toast for contact details that are still placeholders
  const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.append(toast);let tt;
  document.addEventListener('click',e=>{const a=e.target.closest('[data-pending]');if(!a)return;e.preventDefault();toast.textContent=a.dataset.pending;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),3500)});

  // close the phone menu after choosing a page
  const menu=$('.menu');
  if(menu){menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;$('summary',menu).focus()}});
    document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false})}

  // home: tap items to clear the garage
  const room=$('.room');
  const fillForms=list=>$$('textarea[data-items]').forEach(t=>{const line=list.length?'Please take: '+list.join(', ')+'.':'';if(!t.value||t.value===t.dataset.auto){t.value=line;t.dataset.auto=line}});
  if(room){
    const things=$$('.thing',room),list=$('.picked'),lead=$('.drive strong'),go=$('.drive .btn'),all=$('.drive .textbtn');
    const draw=()=>{
      const on=things.filter(t=>t.getAttribute('aria-pressed')==='true').map(t=>t.dataset.name);
      list.replaceChildren(...on.map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-label','Put back: '+n);b.onclick=()=>{things.find(t=>t.dataset.name===n).setAttribute('aria-pressed','false');draw();(list.querySelector('button')||all).focus()};return b}));
      lead.textContent=on.length?(on.length===things.length?'All gone.':on.length+(on.length===1?' item to go':' items to go')):'Tap anything in the garage you want gone.';
      go.textContent=on.length?'Get a quote for '+(on.length===1?'this':'these'):'Get a free quote';
      all.textContent=on.length===things.length?'Put it all back':'Clear the lot';
      room.classList.toggle('empty',on.length===things.length);
      store.set(on);fillForms(on)};
    things.forEach(t=>t.addEventListener('click',()=>{t.setAttribute('aria-pressed','true');draw();const n=things.find(x=>x.getAttribute('aria-pressed')==='false');if(document.activeElement===t)(n||all).focus({preventScroll:true})}));
    all.addEventListener('click',()=>{const e=things.every(t=>t.getAttribute('aria-pressed')==='true');things.forEach((t,i)=>{t.style.transitionDelay=e?'0ms':i*45+'ms';t.setAttribute('aria-pressed',String(!e))});setTimeout(()=>things.forEach(t=>t.style.transitionDelay=''),1000);draw()});
  } else fillForms(store.get());

  // bin sizes
  $$('.sizer').forEach(s=>{const bs=$$('.bins button',s),out=$('output',s),eq=$$('.eq svg',s);
    const pick=b=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const n=+b.dataset.n;eq.forEach((v,i)=>v.classList.toggle('on',i<n));out.textContent=b.dataset.size+' holds about as much as '+n+' household wheelie bins';
      const form=$('select[data-size]',s.closest('main'));if(form)form.value=b.dataset.size};
    bs.forEach(b=>b.addEventListener('click',()=>pick(b)));const first=bs.find(b=>b.getAttribute('aria-pressed')==='true');if(first)pick(first)});

  // before and after
  $$('.ba input').forEach(i=>i.addEventListener('input',()=>i.parentNode.style.setProperty('--p',i.value+'%')));

  // suburb check
  $$('.find').forEach(f=>{const scope=f.closest('main'),msg=$('.found',scope),input=$('input',f);
    const run=()=>{const q=input.value.trim().toLowerCase();$$('.regions li',scope).forEach(li=>{const t=li.textContent;li.replaceChildren(t)});
      if(!q){msg.textContent='Type a suburb first.';return}
      const li=$$('.regions li',scope).find(l=>l.textContent.toLowerCase()===q);
      if(li){const m=document.createElement('mark');m.textContent=li.textContent;li.replaceChildren(m);msg.textContent='Yes, we service '+m.textContent+'.'}
      else msg.textContent=input.value.trim()+' isn’t on this list. We take jobs in surrounding suburbs too, so send us your address and we’ll confirm.'};
    f.addEventListener('submit',e=>{e.preventDefault();run()})});

  // quote page: home or business form
  $$('[data-switch]').forEach(sw=>sw.addEventListener('change',e=>{const m=sw.closest('main');$$('form[data-kind]',m).forEach(f=>f.hidden=f.dataset.kind!==e.target.value)}));

  // enquiry forms
  $$('form[data-kind]').forEach(f=>{
    const file=$('input[type=file]',f),drop=$('.drop',f),thumbs=$('.thumbs',f);let pics=[];
    const show=()=>thumbs.replaceChildren(...pics.map((p,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Remove photo '+(i+1));const im=new Image();im.alt='';im.src=p.url;b.append(im);b.onclick=()=>{URL.revokeObjectURL(p.url);pics.splice(i,1);show()};return b}));
    if(file){
      file.addEventListener('change',()=>{const add=[...file.files].filter(x=>x.type.startsWith('image/'));const e=$('.err',file.closest('.full'));const space=6-pics.length;e.textContent=add.length<file.files.length?'Only photos can be added here.':add.length>space?'You can send up to 6 photos. We kept the first ones.':'';pics.push(...add.slice(0,Math.max(0,space)).map(x=>({file:x,url:URL.createObjectURL(x)})));file.value='';show()});
      ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,()=>drop.classList.add('over')));['dragleave','drop'].forEach(n=>drop.addEventListener(n,()=>drop.classList.remove('over')))}
    const check=el=>{const box=$('#'+el.id+'-e');let m='';if(!el.value.trim())m=el.dataset.need;else if(el.type==='tel'&&el.value.replace(/\D/g,'').length<8)m='That number looks short. Check it and try again.';else if(el.type==='email'&&!/^\S+@\S+\.\S+$/.test(el.value.trim()))m='Check the email address, for example name@company.com.au.';box.textContent=m;el.setAttribute('aria-invalid',String(!!m));return!m};
    const need=$$('[data-need]',f);need.forEach(el=>el.addEventListener('input',()=>{if(el.getAttribute('aria-invalid')==='true')check(el)}));
    f.addEventListener('submit',e=>{e.preventDefault();const bad=need.filter(el=>!check(el));if(bad.length){bad[0].focus();return}
      // WordPress stage: send the form here, then go to the thank-you page so ads can count the enquiry.
      const d=document.createElement('div');d.className='done';d.tabIndex=-1;const h=document.createElement('h3');h.textContent='This is where your thank-you message goes';const p=document.createElement('p');p.textContent='The form works, but it isn’t connected to an inbox yet, so nothing was sent.';const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Back to the form';
      const kids=[...f.children];kids.forEach(k=>k.hidden=true);b.onclick=()=>{d.remove();kids.forEach(k=>k.hidden=false)};d.append(h,p,b);f.append(d);d.focus()})});
}
