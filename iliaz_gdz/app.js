const $=s=>document.querySelector(s),esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button,.tab').forEach(e=>e.classList.remove('on'));b.classList.add('on');$('#'+b.dataset.t).classList.add('on')});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const upd=()=>$('#net').textContent=navigator.onLine?'онлайн (работает и без сети)':'офлайн-режим';upd();addEventListener('online',upd);addEventListener('offline',upd);
/* ---------- МАТЕМАТИКА ---------- */
const fr=v=>{for(let d=1;d<=100;d++){const n=v*d;if(Math.abs(n-Math.round(n))<1e-9)return d==1?''+Math.round(n):Math.round(n)+'/'+d}return null};
const N=v=>{if(!isFinite(v))return'∞';const f=fr(v);return f?(f.includes('/')?f+' ≈ '+(+v.toFixed(6)):f):''+(+v.toFixed(6))};
function comp(s){let t=s.toLowerCase().replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/π/g,'pi').replace(/√/g,'sqrt').replace(/²/g,'^2').replace(/³/g,'^3').replace(/pi/g,'PI').replace(/\^/g,'**');
t=t.replace(/(\d|\)|\bx|\by|PI)\s*(?=[xy(]|PI|sin|cos|tan|sqrt|log|ln|abs)/g,'$1*').replace(/log\(/g,'log10(').replace(/ln\(/g,'log(');
if(!/^[0-9.+\-*/()xy\s]*$/.test(t.replace(/sin|cos|tan|sqrt|log10|log|abs|PI/g,'')))throw Error('Не понимаю запись: '+s);
return new Function('x','y','with(Math){return '+t+'}')}
function gauss(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let i=c;i<n;i++)if(Math.abs(A[i][c])>Math.abs(A[p][c]))p=i;if(Math.abs(A[p][c])<1e-12)throw 0;[A[c],A[p]]=[A[p],A[c]];for(let i=0;i<n;i++)if(i!=c){const f=A[i][c]/A[c][c];A[i]=A[i].map((v,k)=>v-f*A[c][k])}}return A.map((r,i)=>r[n]/r[i])}
function poly(h){const X=[0,1,2,3,4];let c;try{c=gauss(X.map(x=>X.map((_,k)=>x**k)),X.map(h))}catch(e){return null}
for(const x of[-3.5,5.25,7.1]){const p=c.reduce((s,a,k)=>s+a*x**k,0),v=h(x);if(!isFinite(v)||Math.abs(p-v)>1e-6*(1+Math.abs(v)))return null}
c=c.map(a=>Math.abs(a)<1e-9?0:Math.round(a*1e9)/1e9);while(c.length>1&&!c[c.length-1])c.pop();return c}
function roots(h){const r=[],S=.005;let px=-100,pv=h(px);const add=x=>{if(isFinite(x)&&!r.some(q=>Math.abs(q-x)<1e-5))r.push(x)};
for(let x=-100+S;x<=100;x+=S){const v=h(x);if(isFinite(pv)&&isFinite(v)){if(pv==0)add(px);else if(pv*v<0){let a=px,b=x;for(let i=0;i<60;i++){const m=(a+b)/2;h(a)*h(m)<=0?b=m:a=m}add((a+b)/2)}}px=x;pv=v}
return r.map(x=>Math.round(x*1e7)/1e7).sort((a,b)=>a-b)}
const term=(a,v)=>a==0?'':(a<0?'−':'+')+(Math.abs(a)==1&&v?'':N(Math.abs(a)))+v;
function solveMath(src){const parts=src.split(/[;\n]/).map(s=>s.trim()).filter(Boolean),st=[];if(!parts.length)throw Error('Введите задачу');
if(parts.length==2&&parts.every(p=>p.includes('=')))return system(parts);
const s=parts[0],eq=s.split('=');
if(eq.length==1&&!/x/i.test(s)){const v=comp(s)(0,0);return{st:['Вычисляем по порядку действий: скобки → степени → ×÷ → +−.'],ans:esc(s)+' = '+N(v)}}
const f=comp(eq[0]),g=eq[1]!=null?comp(eq[1]):()=>0,h=x=>f(x,0)-g(x,0),c=poly(h);
st.push('Переносим всё в левую часть: f(x) = 0.');
if(c&&c.length<=1)return{st,ans:c[0]==0?'Любое x — решений бесконечно много':'Решений нет'};
if(c&&c.length==2){const[b,a]=[c[0],c[1]];st.push(`Получаем линейное уравнение ${N(a)}·x ${b<0?'−':'+'} ${N(Math.abs(b))} = 0.`,`x = −(${N(b)}) / ${N(a)}`);return{st,ans:'x = '+N(-b/a)}}
if(c&&c.length==3){const[C,B,A]=c,D=B*B-4*A*C;st.push(`Квадратное уравнение ax²+bx+c=0: a=${N(A)}, b=${N(B)}, c=${N(C)}.`,`Дискриминант D = b² − 4ac = ${N(B)}² − 4·${N(A)}·${N(C)} = ${N(D)}.`);
if(D<0)return{st:[...st,'D < 0 — действительных корней нет.'],ans:'Корней нет (в действительных числах)'};
if(D==0){st.push(`D = 0 → один корень: x = −b/(2a).`);return{st,ans:'x = '+N(-B/(2*A))}}
st.push(`D > 0 → два корня: x = (−b ± √D)/(2a), √D = ${N(Math.sqrt(D))}.`);const x1=(-B-Math.sqrt(D))/(2*A),x2=(-B+Math.sqrt(D))/(2*A);st.push('Теорема Виета (проверка): x₁+x₂ = '+N(x1+x2)+', x₁·x₂ = '+N(x1*x2));return{st,ans:`x₁ = ${N(Math.min(x1,x2))};  x₂ = ${N(Math.max(x1,x2))}`}}
if(c)st.push('Многочлен степени '+(c.length-1)+': '+[...c].map((a,k)=>term(a,k?(k>1?'x^'+k:'x'):'')).reverse().join(' ').replace(/^\+/,'')+' = 0.');
st.push('Ищем корни численно: проверяем смену знака функции на [−100; 100] и уточняем делением пополам.');
const r=roots(h);return{st,ans:r.length?r.map((x,i)=>`x${r.length>1?i+1:''} = ${N(x)}`).join(';  '):'Действительных корней на [−100; 100] не найдено'}}
function system(p){const g=p.map(s=>{const[l,r]=s.split('='),f=comp(l),q=comp(r);return(x,y)=>f(x,y)-q(x,y)});
const co=g.map(f=>{const o=f(0,0);return[f(1,0)-o,f(0,1)-o,-o]});
g.forEach((f,i)=>{for(const[x,y]of[[2,3],[-1,4]])if(Math.abs(co[i][0]*x+co[i][1]*y-co[i][2]-f(x,y))>1e-6)throw Error('Поддерживаются только линейные системы 2×2')});
const[[a1,b1,c1],[a2,b2,c2]]=co,D=a1*b2-a2*b1,st=['Приводим к виду ax + by = c:',`(1) ${N(a1)}x + ${N(b1)}y = ${N(c1)}`,`(2) ${N(a2)}x + ${N(b2)}y = ${N(c2)}`,`Метод Крамера: D = a₁b₂ − a₂b₁ = ${N(D)}`];
if(Math.abs(D)<1e-12){return{st,ans:'D = 0: система либо не имеет решений, либо имеет бесконечно много'}}
const Dx=c1*b2-c2*b1,Dy=a1*c2-a2*c1;st.push(`Dx = ${N(Dx)}, Dy = ${N(Dy)}`,'x = Dx/D, y = Dy/D');return{st,ans:`x = ${N(Dx/D)};  y = ${N(Dy/D)}`}}
const out=(el,r)=>{el.innerHTML=(r.st&&r.st.length?'<div class="card"><ol>'+r.st.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>':'')+'<div class="card ans">Ответ: '+r.ans+'</div>'};
const fail=(el,e)=>el.innerHTML='<div class="card err">'+esc(e&&e.message||'Не удалось решить — проверьте запись')+'</div>';
$('#solve').onclick=()=>{try{out($('#mres'),solveMath($('#mq').value))}catch(e){fail($('#mres'),e)}};
['x','²','√(',' π','(',')','^','=',';','+','−','×','÷','sin(','cos('].forEach(k=>{const b=document.createElement('button');b.textContent=k;b.onclick=()=>{const t=$('#mq');t.setRangeText(k,t.selectionStart,t.selectionEnd,'end');t.focus()};$('.keys').append(b)});
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{$('#mq').value=b.textContent;$('#solve').click()});
/* ---------- ФОТО: обрезка + OCR ---------- */
const C={img:null,rot:0,m:null,S:null,r:{x:0,y:0,w:0,h:0}},cv=$('#cv'),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function srcCanvas(){const i=C.img,q=C.rot%2,k=Math.min(1,2400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round((q?i.height:i.width)*k);c.height=Math.round((q?i.width:i.height)*k);const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(C.rot*Math.PI/2);x.scale(k,k);x.drawImage(i,-i.width/2,-i.height/2);return c}
function setupCrop(){C.S=srcCanvas();const k=Math.min((innerWidth-60)/C.S.width,(innerHeight*.55)/C.S.height);cv.width=Math.max(50,Math.round(C.S.width*k));cv.height=Math.max(50,Math.round(C.S.height*k));const m=Math.round(Math.min(cv.width,cv.height)*.06);C.r={x:m,y:m,w:cv.width-2*m,h:cv.height-2*m};draw()}
function draw(){const x=cv.getContext('2d'),{x:a,y:b,w,h}=C.r;x.drawImage(C.S,0,0,cv.width,cv.height);x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,0,cv.width,b);x.fillRect(0,b+h,cv.width,cv.height-b-h);x.fillRect(0,b,a,h);x.fillRect(a+w,b,cv.width-a-w,h);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(a,b,w,h);x.fillStyle='#4f46e5';x.strokeStyle='#fff';for(const[px,py]of[[a,b],[a+w,b],[a,b+h],[a+w,b+h]]){x.fillRect(px-9,py-9,18,18);x.strokeRect(px-9,py-9,18,18)}}
const pt=e=>{const b=cv.getBoundingClientRect();return{x:cl((e.clientX-b.left)*cv.width/b.width,0,cv.width),y:cl((e.clientY-b.top)*cv.height/b.height,0,cv.height)}};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pt(e),r=C.r,cs=[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]],i=cs.findIndex(c=>Math.hypot(c[0]-p.x,c[1]-p.y)<30);
if(i>=0){C.m='r';C.f=cs[3-i]}else if(p.x>r.x&&p.x<r.x+r.w&&p.y>r.y&&p.y<r.y+r.h){C.m='m';C.o={x:p.x-r.x,y:p.y-r.y}}else{C.m='r';C.f=[p.x,p.y]}};
cv.onpointermove=e=>{if(!C.m)return;const p=pt(e),r=C.r;if(C.m=='m'){r.x=cl(p.x-C.o.x,0,cv.width-r.w);r.y=cl(p.y-C.o.y,0,cv.height-r.h)}else{const[fx,fy]=C.f;C.r={x:Math.min(fx,p.x),y:Math.min(fy,p.y),w:Math.abs(p.x-fx),h:Math.abs(p.y-fy)}}draw()};
cv.onpointerup=cv.onpointercancel=()=>{C.m=null;if(C.r.w<20||C.r.h<20){C.r={x:0,y:0,w:cv.width,h:cv.height};draw()}};
function openCrop(f){const i=new Image();i.onload=()=>{C.img=i;C.rot=0;$('#crop').hidden=false;setupCrop();$('#recrop').hidden=false};i.onerror=()=>$('#ocr').textContent='Не удалось открыть изображение';i.src=URL.createObjectURL(f)}
$('#cam').onchange=$('#gal').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openCrop(f)};
$('#recrop').onclick=()=>{if(C.img){$('#crop').hidden=false;setupCrop()}};
$('#cRot').onclick=()=>{C.rot=(C.rot+1)%4;setupCrop()};$('#cNo').onclick=()=>$('#crop').hidden=true;
function cut(all){const S=C.S,k=S.width/cv.width,r=all?{x:0,y:0,w:cv.width,h:cv.height}:C.r,w=Math.round(r.w*k),h=Math.round(r.h*k),u=Math.min(3,Math.max(1,300/h)),c=document.createElement('canvas');c.width=Math.round(w*u);c.height=Math.round(h*u);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(S,r.x*k,r.y*k,w,h,0,0,c.width,c.height);
const d=x.getImageData(0,0,c.width,c.height),p=d.data;let lo=255,hi=0;for(let i=0;i<p.length;i+=4){const g=.3*p[i]+.59*p[i+1]+.11*p[i+2];p[i]=g;if(g<lo)lo=g;if(g>hi)hi=g}const sc=255/Math.max(1,hi-lo);for(let i=0;i<p.length;i+=4){const g=Math.min(255,(p[i]-lo)*sc);p[i]=p[i+1]=p[i+2]=g;p[i+3]=255}x.putImageData(d,0,0);return c}
async function ocr(c){const st=$('#ocr');st.textContent='Распознаю текст…';let ok=0;
try{const A=n=>new URL('vendor/ocr/'+n,location.href).href;let cfg={gzip:true};try{cfg=await(await fetch('vendor/ocr/config.json')).json()}catch(_){}
await new Promise((res,no)=>{if(window.Tesseract)return res();const s=document.createElement('script');s.src=A('tesseract.min.js');s.onload=res;s.onerror=no;document.head.append(s)});ok=1;
const w=await Tesseract.createWorker('eng',1,{workerPath:A('worker.min.js'),corePath:A('core/'),langPath:A('lang/'),gzip:cfg.gzip,workerBlobURL:false});
await w.setParameters({tessedit_pageseg_mode:'6'});const{data}=await w.recognize(c);await w.terminate();
const t=data.text.replace(/[хХ]/g,'x').replace(/[—–−]/g,'-').replace(/×/g,'*').replace(/\n{2,}/g,'\n').trim();$('#mq').value=t;
st.textContent=t?'Проверьте распознанный текст, исправьте при необходимости и нажмите «Решить».':'Текст не найден — обрежьте точнее или введите вручную.'}
catch(_){st.textContent=ok?'Ошибка распознавания. Введите условие вручную.':'OCR-модуль не найден (сайт не был собран командой npm run build — см. README). Введите условие вручную.'}}
function finish(all){const c=cut(all);$('#crop').hidden=true;$('#prev').src=c.toDataURL('image/jpeg',.85);$('#prev').hidden=false;ocr(c)}
$('#cOk').onclick=()=>finish(false);$('#cAll').onclick=()=>finish(true);
addEventListener('load',()=>{if(navigator.onLine)fetch('vendor/ocr/files.json').then(r=>r.ok?r.json():[]).then(l=>l.forEach(f=>fetch('vendor/ocr/'+f).catch(()=>{}))).catch(()=>{})});
/* ---------- ГЕОМЕТРИЯ ---------- */
const PI=Math.PI,G={'Треугольник (по 3 сторонам)':[['a','b','c'],([a,b,c])=>{const p=(a+b+c)/2;return[['Периметр',a+b+c],['Площадь (формула Герона)',Math.sqrt(p*(p-a)*(p-b)*(p-c))]]}],
'Прямоугольный треугольник (катеты)':[['a','b'],([a,b])=>[['Гипотенуза c=√(a²+b²)',Math.hypot(a,b)],['Площадь a·b/2',a*b/2],['Периметр',a+b+Math.hypot(a,b)]]],
'Прямоугольник':[['a','b'],([a,b])=>[['Площадь',a*b],['Периметр',2*(a+b)],['Диагональ',Math.hypot(a,b)]]],
'Квадрат':[['a'],([a])=>[['Площадь',a*a],['Периметр',4*a],['Диагональ',a*Math.SQRT2]]],
'Параллелограмм':[['a','h'],([a,h])=>[['Площадь a·h',a*h]]],
'Трапеция':[['a','b','h'],([a,b,h])=>[['Площадь (a+b)/2·h',(a+b)/2*h]]],
'Круг':[['r'],([r])=>[['Площадь πr²',PI*r*r],['Длина окружности 2πr',2*PI*r]]],
'Куб':[['a'],([a])=>[['Объём a³',a**3],['Площадь поверхности 6a²',6*a*a]]],
'Параллелепипед':[['a','b','c'],([a,b,c])=>[['Объём abc',a*b*c],['Площадь поверхности',2*(a*b+b*c+a*c)]]],
'Цилиндр':[['r','h'],([r,h])=>[['Объём πr²h',PI*r*r*h],['Площадь поверхности 2πr(r+h)',2*PI*r*(r+h)]]],
'Конус':[['r','h'],([r,h])=>[['Образующая l',Math.hypot(r,h)],['Объём πr²h/3',PI*r*r*h/3],['Площадь поверхности πr(r+l)',PI*r*(r+Math.hypot(r,h))]]],
'Шар':[['r'],([r])=>[['Объём 4πr³/3',4*PI*r**3/3],['Площадь поверхности 4πr²',4*PI*r*r]]]};
const fields=(box,names)=>{box.innerHTML=names.map(n=>`<div><label>${n}</label><input type="number" step="any" data-n="${n}"></div>`).join('')};
for(const k in G)$('#gsel').add(new Option(k,k));const gf=()=>fields($('#gin'),G[$('#gsel').value][0]);$('#gsel').onchange=gf;gf();
$('#gcalc').onclick=()=>{const v=[...$('#gin').querySelectorAll('input')].map(i=>parseFloat(i.value));if(v.some(isNaN)||v.some(x=>x<=0))return fail($('#gres'),Error('Введите положительные числа во все поля'));
const r=G[$('#gsel').value][1](v);if(r.some(x=>isNaN(x[1])))return fail($('#gres'),Error('Такой фигуры не существует'));$('#gres').innerHTML=r.map(x=>`<div class="card ans">${x[0]}: ${N(x[1])}</div>`).join('')};
/* ---------- ФИЗИКА ---------- */
const g9=9.81,P={'Скорость: v = s/t':{v:'s/t',s:'v*t',t:'s/v'},'Ускорение: a = (v−v₀)/t':{a:'(v-v0)/t',v:'v0+a*t',v0:'v-a*t',t:'(v-v0)/a'},'Путь: s = v₀t + at²/2':{s:'v0*t+a*t**2/2',a:'2*(s-v0*t)/t**2'},
'2-й закон Ньютона: F = ma':{F:'m*a',m:'F/a',a:'F/m'},'Вес: P = mg':{P:`m*${g9}`,m:`P/${g9}`},'Импульс: p = mv':{p:'m*v',m:'p/v',v:'p/m'},'Давление: p = F/S':{p:'F/S',F:'p*S',S:'F/p'},'Плотность: ρ = m/V':{r:'m/V',m:'r*V',V:'m/r'},
'Работа: A = Fs':{A:'F*s',F:'A/s',s:'A/F'},'Мощность: N = A/t':{N:'A/t',A:'N*t',t:'A/N'},'Кинетическая энергия: Eк = mv²/2':{E:'m*v**2/2',m:'2*E/v**2',v:'Math.sqrt(2*E/m)'},'Потенциальная энергия: Eп = mgh':{E:`m*${g9}*h`,m:`E/(${g9}*h)`,h:`E/(${g9}*m)`},
'Закон Ома: I = U/R':{I:'U/R',U:'I*R',R:'U/I'},'Мощность тока: P = UI':{P:'U*I',U:'P/I',I:'P/U'},'Теплота: Q = cmΔT':{Q:'c*m*dT',c:'Q/(m*dT)',m:'Q/(c*dT)',dT:'Q/(c*m)'}};
for(const k in P)$('#psel').add(new Option(k,k));
const pf=()=>fields($('#pin'),Object.keys(P[$('#psel').value]));$('#psel').onchange=pf;pf();
$('#pcalc').onclick=()=>{const F=P[$('#psel').value],inp=[...$('#pin').querySelectorAll('input')],em=inp.filter(i=>i.value==='');if(em.length!=1)return fail($('#pres'),Error('Оставьте пустым ровно одно поле — его мы найдём'));
const n=em[0].dataset.n,env={};inp.forEach(i=>{if(i.value!=='')env[i.dataset.n]=parseFloat(i.value)});try{const r=new Function(...Object.keys(env),'with(Math){return '+F[n]+'}')(...Object.values(env));
$('#pres').innerHTML=`<div class="card">Формула: ${n} = ${esc(F[n].replace(/\*\*/g,'^').replace(/\*/g,'·'))}</div><div class="card ans">${n} = ${N(r)}</div>`}catch(e){fail($('#pres'),e)}};
/* ---------- ХИМИЯ ---------- */
const EL={H:['Водород',1.008],He:['Гелий',4.003],Li:['Литий',6.94],Be:['Бериллий',9.012],B:['Бор',10.81],C:['Углерод',12.011],N:['Азот',14.007],O:['Кислород',15.999],F:['Фтор',18.998],Ne:['Неон',20.18],Na:['Натрий',22.99],Mg:['Магний',24.305],Al:['Алюминий',26.982],Si:['Кремний',28.086],P:['Фосфор',30.974],S:['Сера',32.06],Cl:['Хлор',35.45],Ar:['Аргон',39.948],K:['Калий',39.098],Ca:['Кальций',40.078],Ti:['Титан',47.867],Cr:['Хром',51.996],Mn:['Марганец',54.938],Fe:['Железо',55.845],Co:['Кобальт',58.933],Ni:['Никель',58.693],Cu:['Медь',63.546],Zn:['Цинк',65.38],Br:['Бром',79.904],Ag:['Серебро',107.868],Sn:['Олово',118.71],I:['Иод',126.904],Ba:['Барий',137.327],W:['Вольфрам',183.84],Pt:['Платина',195.084],Au:['Золото',196.967],Hg:['Ртуть',200.592],Pb:['Свинец',207.2],U:['Уран',238.029]};
function parseF(f){let i=0;const num=()=>{const m=/^\d+/.exec(f.slice(i));if(m){i+=m[0].length;return+m[0]}return 1};
const grp=()=>{const o={};while(i<f.length){const c=f[i];if(c=='('){i++;const g=grp(),n=num();for(const k in g)o[k]=(o[k]||0)+g[k]*n}else if(c==')'){i++;return o}else{const m=/^[A-Z][a-z]?/.exec(f.slice(i));if(!m||!EL[m[0]])throw Error('Неизвестный элемент в «'+f+'»');i+=m[0].length;o[m[0]]=(o[m[0]]||0)+num()}}return o};return grp()}
$('#cmb').onclick=()=>{try{const f=$('#cm').value.trim(),p=parseF(f),m=Object.entries(p).reduce((s,[k,n])=>s+EL[k][1]*n,0);
$('#cmr').innerHTML=`<div class="card">${Object.entries(p).map(([k,n])=>`${k}: ${n} × ${EL[k][1]} = ${+(n*EL[k][1]).toFixed(3)}`).join('<br>')}</div><div class="card ans">M(${esc(f)}) = ${+m.toFixed(3)} г/моль</div>`}catch(e){fail($('#cmr'),e)}};
function balance(s){const[L,R]=s.replace(/\s/g,'').split(/=|->|→/),ls=L.split('+'),sp=[...ls,...R.split('+')],P=sp.map(parseF),els=[...new Set(P.flatMap(Object.keys))],n=sp.length;
const M=els.map(e=>P.map((p,j)=>(p[e]||0)*(j<ls.length?1:-1))),piv=[];let r=0;
for(let c=0;c<n&&r<M.length;c++){let p=r;for(let i=r;i<M.length;i++)if(Math.abs(M[i][c])>Math.abs(M[p][c]))p=i;if(Math.abs(M[p][c])<1e-9)continue;[M[r],M[p]]=[M[p],M[r]];const d=M[r][c];M[r]=M[r].map(v=>v/d);for(let i=0;i<M.length;i++)if(i!=r){const f=M[i][c];M[i]=M[i].map((v,k)=>v-f*M[r][k])}piv.push(c);r++}
const free=[...Array(n).keys()].filter(c=>!piv.includes(c));if(free.length!=1)throw Error('Не удалось уравнять — проверьте формулы');const x=Array(n).fill(0);x[free[0]]=1;piv.forEach((c,i)=>x[c]=-M[i][free[0]]);
for(let m=1;m<=200;m++){const y=x.map(v=>v*m);if(y.every(v=>Math.abs(v-Math.round(v))<1e-6)&&y.every(v=>Math.round(v)>0)){const t=(a,b)=>a.map((_,i)=>(Math.round(y[b+i])>1?Math.round(y[b+i]):'')+sp[b+i]).join(' + ');return t(ls,0)+' → '+t(R.split('+'),ls.length)}}throw Error('Реакция невозможна с такими формулами')}
$('#cbb').onclick=()=>{try{$('#cbr').innerHTML='<div class="card ans">'+esc(balance($('#cb').value))+'</div>'}catch(e){fail($('#cbr'),e)}};
const ct=()=>{const q=$('#cs').value.toLowerCase();$('#ct').innerHTML=Object.entries(EL).map(([k,[n,m]],i)=>({k,n,m,z:i})).filter(e=>!q||(e.k+e.n+e.m).toLowerCase().includes(q)).map(e=>`<div><b>${e.k}</b> — ${e.n}<br><span class="muted">M = ${e.m}</span></div>`).join('')};$('#cs').oninput=ct;ct();
/* ---------- ЯЗЫКИ ---------- */
const RU=[['Безударные гласные в корне','Проверяем подбором однокоренного слова, где гласная под ударением: гора́ — го́ры (пишем «о»), трава́ — тра́вы (пишем «а»).'],
['ЖИ–ШИ, ЧА–ЩА, ЧУ–ЩУ','После ж, ш, ч, щ пишем и, а, у: жизнь, шина, чаща, чудо, щука. Не пишем ы, я, ю.'],
['-ТСЯ и -ТЬСЯ','Вопрос «что делает?» → -тся (учится). Вопрос «что делать?» → -ться (учиться).'],
['Н и НН в прилагательных','-нн- в суффиксах -онн-/-енн-: станционный, вдохновенный. -н- в суффиксах -ан-/-ян-/-ин-: кожаный, ветряной. Исключения: стеклянный, оловянный, деревянный.'],
['НЕ с глаголами','Пишется раздельно: не читал, не знаю. Слитно, если слово без НЕ не употребляется: ненавидеть, негодовать, недоумевать.'],
['Мягкий знак после шипящих','Пишем в существительных 3-го склонения (женский род): ночь, мышь, рожь. Не пишем в мужском роде: нож, мяч, плащ.'],
['Запятая в сложном предложении','Между частями сложносочинённого предложения перед и, а, но, однако ставится запятая, если у частей разные подлежащие: Солнце село, и стало холодно.'],
['Приставки З-/С-','Перед глухими согласными — с-, перед звонкими и гласными — з-: сделать, спросить, но здесь, зажечь.']];
const KY=[['Алфавит','В кыргызском алфавите 36 букв. Специфические: ң, ө, ү. Гласных звуков 8: а, о, у, ы, э (е), ө, ү, и.'],
['Закон гармонии гласных (үндөштүк)','Суффикс зависит от последнего гласного основы: ата → аталар, эне → энелер, кол → колдор, көз → көздөр (твёрдые/мягкие, губные/негубные).'],
['Падежи (жөндөмөлөр)','6 падежей: Атооч (китеп), Илик (китептин), Барыш (китепке), Табыш (китепти), Жатыш (китепте), Чыгыш (китептен).'],
['Множественное число','Суффиксы -лар/-лер/-лор/-лөр и их варианты с д-, т-: бала → балалар, мектеп → мектептер, үй → үйлөр, тоо → тоолор, кол → колдор.'],
['Порядок слов','Сказуемое стоит в конце: Мен китеп окуйм (дословно: «Я книгу читаю»).'],
['Личные местоимения','мен (я), сен (ты), ал (он/она), биз (мы), силер (вы), алар (они). Вежливое «вы» — сиз.']];
const KD=[['салам','привет'],['рахмат','спасибо'],['китеп','книга'],['мектеп','школа'],['үй','дом'],['суу','вода'],['нан','хлеб'],['тоо','гора'],['көл','озеро'],['күн','солнце / день'],['ай','луна / месяц'],['жылдыз','звезда'],['бала','ребёнок'],['ата','отец'],['эне','мать'],['мугалим','учитель'],['окуучу','ученик'],['сан','число'],['эсеп','задача / счёт'],['теңдеме','уравнение'],['үч бурчтук','треугольник'],['тегерек','круг'],['жооп','ответ'],['тил','язык']];
const rules=(id,a)=>{const q=(document.querySelector(`[data-l=${id}]`).value||'').toLowerCase();$('#'+id).innerHTML=a.filter(r=>(r[0]+r[1]).toLowerCase().includes(q)).map(r=>`<details><summary>${r[0]}</summary><p>${r[1]}</p></details>`).join('')||'<p class="muted">Ничего не найдено</p>'};
document.querySelectorAll('.srch').forEach(i=>i.oninput=()=>rules(i.dataset.l,i.dataset.l=='rl'?RU:KY));rules('rl',RU);rules('kl',KY);
const kd=()=>{const q=$('#ks').value.toLowerCase();$('#kd').innerHTML=KD.filter(w=>w.join(' ').includes(q)).map(w=>`<div><b>${w[0]}</b><br><span class="muted">${w[1]}</span></div>`).join('')};$('#ks').oninput=kd;kd();
const quiz=(el,Q)=>{let sc=0,n=0;const box=$(el);Q.forEach(([q,o,a,h])=>{const d=document.createElement('div');d.className='q';d.innerHTML='<div>'+q+'</div>';o.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(d.dataset.done)return;d.dataset.done=1;n++;b.classList.add(i==a?'good':'bad');if(i==a)sc++;else d.querySelectorAll('button')[a].classList.add('good');const p=document.createElement('div');p.className='muted';p.textContent=h;d.append(p);if(n==Q.length)box.append(Object.assign(document.createElement('b'),{textContent:`Результат: ${sc} из ${Q.length}`}))};d.append(b)});box.append(d)})};
quiz('#rq',[['Вставьте букву: г_ра (холм)',['а','о'],1,'гора́ — го́ры'],['Вставьте: ж_раф',['и','ы'],0,'жи–ши пиши с «и»'],['Он старается (что делает?) выучи_ся',['тся','ться'],0,'что делает? → -тся'],['Хочет (что делать?) учи_ся',['тся','ться'],1,'что делать? → -ться'],['Выберите верное:',['мышъ','мышь','мыш'],1,'сущ. 3-го склонения — ь'],['Выберите:',['стеклянный','стекляный'],0,'исключение: стеклянный']]);
quiz('#kq',[['Мн. число слова «бала» (ребёнок):',['балалар','балалер'],0,'гласные задние → -лар'],['Мн. число слова «мектеп» (школа):',['мектептар','мектептер'],1,'после п → -тер, гласная е'],['Сколько букв в кыргызском алфавите?',['33','36','32'],1,'36 букв'],['Как переводится «рахмат»?',['привет','спасибо','книга'],1,'рахмат — спасибо'],['Сколько падежей в кыргызском языке?',['6','7','4'],0,'6 падежей'],['Кыргызское слово «эсеп» — это:',['задача','дом','вода'],0,'эсеп — задача, счёт']]);
