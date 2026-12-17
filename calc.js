// أساس المساحات: جدول "المساحة المخصصة للرأس/حظيرة مبيت" في المحاضرة
const DEF={
 sheep:{adultF:'نعاج بالغة',adultM:'كباش',young:'حوالي/جداء (3–12 شهر)',kid:'حملان رضيعة (حتى 3 شهور)',
  a:{adultM:1.5,adultF:1.3,young:0.75,kid:0.25},fence:'1 – 1.25 م'},
 goat:{adultF:'ماعز بالغة',adultM:'تيوس',young:'جداء (3–12 شهر)',kid:'جداء رضيعة (حتى 3 شهور)',
  a:{adultM:2,adultF:1.3,young:0.75,kid:0.3},fence:'1.5 م'}};
const FEED={adultM:40,adultF:40,young:20,kid:20}; // سم لكل رأس (من المحاضرة)
const $=id=>document.getElementById(id);
const f=(x,d=0)=>Number(x).toLocaleString('ar-EG',{maximumFractionDigits:d,minimumFractionDigits:d});
let custom={};
// فئات العمر (أسنان القواطع من المحاضرة: ثنايا/رباعيان/سداسيان/قارحان)
const CLS=[ // key, area-group, label
 ['adultM','adultM','m'],['t1','adultF','t1'],['t2','adultF','t2'],['t3','adultF','t3'],['t4','adultF','t4'],
 ['y12','young','y12'],['y6','young','y6'],['y3','young','y3'],['kid','kid','kid']];
const NAMES={
 sheep:{adultM:'كباش (تلقيح)',t1:'نعاج ثنايا (1.5–2 سنة)',t2:'نعاج رباعيان (2–3 سنة)',t3:'نعاج سداسيان (3–4 سنة)',t4:'نعاج قارحان (4 سنوات فأكثر)',y12:'إناث إحلال (12–18 شهر)',y6:'حوالي (6–12 شهر)',y3:'حملان مفطومة (3–6 شهور)',kid:'حملان رضيعة (0–3 شهور)'},
 goat:{adultM:'تيوس (تلقيح)',t1:'ماعز ثنايا (1–2 سنة)',t2:'ماعز رباعيان (2–3 سنة)',t3:'ماعز سداسيان (3–4 سنة)',t4:'ماعز قارحان (4 سنوات فأكثر)',y12:'إناث إحلال (12–18 شهر)',y6:'جداء (6–12 شهر)',y3:'جداء مفطومة (3–6 شهور)',kid:'جداء رضيعة (0–3 شهور)'}};
function perEwe(p,sp){ // عدد كل فئة لكل أنثى بالغة (E=1)
 const s=sp==='sheep'?1.5:1, L=Math.max(1/Math.max(p.repl/100,0.05),1);
 const ov=(a,b)=>Math.max(0,Math.min(b,s+L)-Math.max(a,s))/L;
 const B=p.prolif, W=B*p.surv/100, keep=1-p.sold/100;
 const F={t1:ov(s,2),t2:ov(2,3),t3:ov(3,4),t4:ov(4,1e9)};
 return {adultM:1/p.ratio,...F,
  y12:Math.min(p.repl/100,W*keep/2)*0.5,   // إناث الإحلال أثناء 6 شهور قبل أول تلقيح (تقريباً)
  y6:W*keep*0.5, y3:W*0.25, kid:B*0.25};
}
function herd(p,sp){
 const r=perEwe(p,sp);let E=1;const adultF=['t1','t2','t3','t4'];
 const per=Object.values(r).reduce((a,b)=>a+b,0)+1-1; // مجموع الفئات لكل أنثى بالغة (الإناث البالغة داخلة في t1..t4)
 E=p.n/per;
 const raw={};Object.keys(r).forEach(k=>raw[k]=r[k]*E);
 // تقريب مع الحفاظ على الإجمالي (أكبر باقي)
 const out={},ks=Object.keys(raw);let sum=0;ks.forEach(k=>{out[k]=Math.floor(raw[k]);sum+=out[k]});
 ks.sort((a,b)=>(raw[b]-out[b])-(raw[a]-out[a]));for(let i=0;sum<p.n;i++,sum++)out[ks[i%ks.length]]++;
 if(out.adultM<1&&p.n>=10){out.adultM=1;const big=ks.find(k=>out[k]>1&&k!=='adultM');out[big]--}
 return out;
}
function calc(){
 const sp=$('species').value,d=DEF[sp],nm=NAMES[sp];
 const p={shade:+$('shade').value,n:Math.max(1,Math.round(+$('n').value)),ratio:+$('ratio').value,prolif:+$('prolif').value,surv:+$('surv').value,repl:+$('repl').value,sold:+$('sold').value,serv:+$('serv').value,lamb:+$('lamb').value};
 const h=herd(p,sp),keys=CLS.map(c=>c[0]);
 const grp=Object.fromEntries(CLS.map(c=>[c[0],c[1]]));
 const area={},feed={};keys.forEach(k=>{area[k]=custom[sp+k]??d.a[grp[k]];feed[k]=custom['f'+k]??FEED[grp[k]]});
 const total=keys.reduce((s,k)=>s+h[k],0);
 const breeders=h.t1+h.t2+h.t3+h.t4;
 let rows='<tr><th>الفئة العمرية</th><th>العدد</th><th>%</th></tr>';
 keys.forEach(k=>rows+=`<tr><td>${nm[k]}</td><td>${f(h[k])}</td><td>${f(h[k]/total*100,1)}%</td></tr>`);
 rows+=`<tr class="tot"><td>الإجمالي</td><td>${f(total)}</td><td>100%</td></tr>`;$('herd').innerHTML=rows;
 let net=0,fl=0;
 let s='<tr><th>الفئة</th><th>م²/رأس</th><th>المساحة م²</th><th>المعلف سم/رأس</th><th>طول المعلف م</th></tr>';
 keys.forEach(k=>{const a=h[k]*area[k],fm=h[k]*feed[k]/100;net+=a;fl+=fm;
  s+=`<tr><td>${nm[k]}</td><td>${f(area[k],2)}</td><td>${f(a,1)}</td><td>${f(feed[k])}</td><td>${f(fm,1)}</td></tr>`});
 const penN=Math.ceil(breeders*p.lamb/100),penA=penN*1.5;
 s+=`<tr><td>حظائر الولادة والعزل (${f(penN)} × 1.5 م²) <span class="src">تقدير</span></td><td>1.50</td><td>${f(penA,1)}</td><td>–</td><td>–</td></tr>`;net+=penA;
 const svc=net*p.serv/100,tot=net+svc;
 s+=`<tr class="tot"><td>صافي مساحة الإيواء</td><td></td><td>${f(net,1)}</td><td></td><td>${f(fl,1)}</td></tr>`;
 s+=`<tr><td>خدمات وممرات (${f(p.serv)}%)</td><td></td><td>${f(svc,1)}</td><td></td><td></td></tr>`;
 s+=`<tr class="tot"><td>المساحة الكلية للحظائر</td><td></td><td>${f(tot,1)}</td><td></td><td></td></tr>`;
 $('space').innerHTML=s;
 $('kpis').innerHTML=[['إجمالي القطيع',f(total)+' رأس'],['الإناث البالغة (أمهات)',f(breeders)],['المساحة الكلية',f(tot,0)+' م²'],['متوسط المساحة/رأس',f(tot/total,2)+' م²'],['طول المعلف',f(fl,0)+' م'],['بالفدان',f(tot/4200,2)+' فدان']].map(x=>`<div class="kpi">${x[0]}<b>${x[1]}</b></div>`).join('');
 $('extra').innerHTML=`<p><b>ملاحظات التصميم:</b> ارتفاع السور ${d.fence} (من المحاضرة). الرضيعة تحتاج منافذ (creep feeding) منفصلة عن الأمهات.</p>
 <p class="note">توزيع النعاج على الأعمار يفترض عمراً إنتاجياً = 1 ÷ نسبة الإحلال (20% ← 5 سنوات) وتوزيعاً متساوياً للأعمار. الفدان = 4200 م². المخطط تقريبي: التظليل مفترض 50% للفئات (100% للرضيعة والولادة) ويمكن تعديله، والمعالف باللون البني على جانب الممر المسقوف.</p>`;
 const pensL=keys.filter(k=>h[k]>0).map(k=>({k,name:nm[k],n:h[k],A:h[k]*area[k],roof:k==='kid'?1:p.shade/100}));
 pensL.push({k:'mat',name:'حظائر الولادة والعزل',n:penN,A:penA,roof:1});
 drawFarm(pensL,svc);
 $('params').innerHTML=keys.map(k=>`<div><label>${nm[k]} – م²/رأس</label><input type="number" step="0.05" value="${area[k]}" onchange="custom['${sp+k}']=+this.value;calc()"></div><div><label>${nm[k]} – معلف سم</label><input type="number" value="${feed[k]}" onchange="custom['f${k}']=+this.value;calc()"></div>`).join('');
}

const COL={adultM:'#c9a66b',t1:'#8fbf8f',t2:'#7fb77f',t3:'#6fae6f',t4:'#5fa55f',y12:'#9ec5e8',y6:'#8dbbe0',y3:'#f2c879',kid:'#f6a9a0',mat:'#c6a7e0'};
function drawFarm(pens,svcArea){
 const DM=14,M=44;
 pens.forEach(q=>{q.d=Math.min(DM,Math.max(2.5,Math.sqrt(q.A)));q.w=q.A/q.d});
 const rows=[[],[]],wd=[0,0];
 [...pens].sort((a,b)=>b.A-a.A).forEach(q=>{const r=wd[0]<=wd[1]?0:1;rows[r].push(q);wd[r]+=q.w});
 const L=Math.max(wd[0],wd[1],12);
 const S=Math.max(3,Math.min(40,820/L));
 const hT=Math.max(0,...rows[0].map(q=>q.d)),hB=Math.max(0,...rows[1].map(q=>q.d));
 const al=Math.max(3,svcArea/L),H=hT+al+hB;
 const W=L*S+M*2,HH=H*S+M*2+30;
 let g='',idx=0,leg='',roofT=0,openT=0;
 const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
 rows.forEach((row,ri)=>{let x=0;row.forEach(q=>{
  idx++;const px=M+x*S,rd=q.d*q.roof,od=q.d-rd;
  const y0=ri===0?M+(hT-q.d)*S:M+(hT+al)*S;
  const roofY=ri===0?y0+od*S:y0, openY=ri===0?y0:y0+rd*S;
  g+=rect(px,openY,q.w*S,od*S,'#fbf3e0','stroke="#444" stroke-width="1"');
  g+=rect(px,roofY,q.w*S,rd*S,COL[q.k]||'#9c9','stroke="#444" stroke-width="1"');
  g+=rect(px,roofY,q.w*S,rd*S,'url(#roof)','');
  const fy=ri===0?y0+q.d*S-2:y0+2;
  if(q.k!=='mat')g+=`<line x1="${px+3}" y1="${fy}" x2="${px+q.w*S-3}" y2="${fy}" stroke="#7a4a1a" stroke-width="3"/>`;
  const big=q.w*S>85&&q.d*S>46;
  const cy=y0+q.d*S/2;
  g+=big?`<text x="${px+q.w*S/2}" y="${cy-6}" text-anchor="middle" font-size="11" font-weight="700">${idx}. ${q.name.split('(')[0]}</text><text x="${px+q.w*S/2}" y="${cy+8}" text-anchor="middle" font-size="11">${f(q.n)} رأس • ${f(q.A,0)} م²</text><text x="${px+q.w*S/2}" y="${cy+21}" text-anchor="middle" font-size="9.5" fill="#333">${f(q.w,1)}×${f(q.d,1)} م</text>`
   :`<circle cx="${px+q.w*S/2}" cy="${cy}" r="9" fill="#fff" stroke="#333"/><text x="${px+q.w*S/2}" y="${cy+4}" text-anchor="middle" font-size="11" font-weight="700">${idx}</text>`;
  roofT+=q.A*q.roof;openT+=q.A*(1-q.roof);
  leg+=`<tr><td>${idx}</td><td style="text-align:right"><span class="sw" style="background:${COL[q.k]}"></span>${q.name}</td><td>${f(q.n)}</td><td>${f(q.w,1)} × ${f(q.d,1)} م</td><td>${f(q.A,0)}</td><td>${f(q.A*q.roof,0)}</td><td>${f(q.A*(1-q.roof),0)}</td></tr>`;
  x+=q.w});});
 const ay=M+hT*S;
 g=rect(M,ay,L*S,al*S,'#e9e9e9','stroke="#444"')+rect(M,ay,L*S,al*S,'url(#roof)')+`<text x="${M+L*S/2}" y="${ay+al*S/2+4}" text-anchor="middle" font-size="11" fill="#333">ممر التغذية والخدمة (مسقوف) — عرض ${f(al,1)} م</text>`+g;
 const dim=`<line x1="${M}" y1="${HH-18}" x2="${M+L*S}" y2="${HH-18}" stroke="#000" marker-start="url(#ar)" marker-end="url(#ar)"/><text x="${M+L*S/2}" y="${HH-6}" text-anchor="middle" font-size="12" font-weight="700">${f(L,1)} م</text>
 <line x1="${M-14}" y1="${M}" x2="${M-14}" y2="${M+H*S}" stroke="#000" marker-start="url(#ar)" marker-end="url(#ar)"/><text transform="translate(${M-20},${M+H*S/2}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700">${f(H,1)} م</text>`;
 const land=L*H;
 $('farm').innerHTML=`<svg viewBox="0 0 ${W} ${HH}" role="img" aria-label="مخطط المزرعة"><defs>
 <pattern id="roof" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#00000033" stroke-width="2"/></pattern>
 <marker id="ar" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L6 3L0 6z"/></marker></defs>
 <rect x="${M-4}" y="${M-4}" width="${L*S+8}" height="${H*S+8}" fill="none" stroke="#2e7d32" stroke-width="3" rx="3"/>${g}${dim}</svg>
 <div class="legend"><span><i class="roofsw"></i> مظلل (مسقوف)</span><span><i class="opensw"></i> مكشوف (فناء)</span><span><i class="fd"></i> معلف</span></div>
 <div class="kpis"><div class="kpi">مساحة الأرض المسوّرة<b>${f(land,0)} م²</b></div><div class="kpi">المظلل (مسقوف)<b>${f(roofT+al*L,0)} م²</b></div><div class="kpi">المكشوف<b>${f(openT,0)} م²</b></div><div class="kpi">الأبعاد التقريبية<b>${f(L,0)} × ${f(H,0)} م</b></div></div>
 <table><tr><th>#</th><th>الحظيرة</th><th>العدد</th><th>الأبعاد</th><th>المساحة م²</th><th>مظلل م²</th><th>مكشوف م²</th></tr>${leg}</table>`;
}
function share(){const q=new URLSearchParams();['species','shade','n','ratio','prolif','surv','repl','sold','serv','lamb'].forEach(i=>q.set(i,$(i).value));
 const u=location.href.split('?')[0]+'?'+q;navigator.clipboard.writeText(u).then(()=>alert('تم نسخ الرابط'))}
new URLSearchParams(location.search).forEach((v,k)=>{if($(k))$(k).value=v});
$('species').addEventListener('change',()=>{custom={};calc()});
document.querySelectorAll('input').forEach(e=>e.addEventListener('input',()=>{if(!e.closest('#params'))calc()}));
calc();
