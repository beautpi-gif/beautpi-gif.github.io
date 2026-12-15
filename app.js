const $=s=>document.querySelector(s),D=$('dialog'),I=n=>'<i data-lucide="'+n+'"></i>',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),B=(t,f,c='',i='')=>'<button type="button" class="'+c+'" onclick="'+f+'">'+(i?I(i):'')+t+'</button>',tag=(t,c='')=>'<span class="tag '+c+'">'+t+'</span>',money=n=>Number(n).toLocaleString('en-US'),today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Bangkok'}),date=d=>new Date(d+'T12:00').toLocaleDateString('th-TH',{day:'numeric',month:innerWidth<760?'short':'long',year:'numeric'}),time=()=>new Date().toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'}),key='iceflow-pages-demo-45',price=45,colors=['#1676db','#079e79','#8851d8','#f38a23'],methods=['เงินสด','เงินโอน','ค้างชำระ'],types=['น้ำแข็งหลอดเล็ก','น้ำแข็งหลอดใหญ่','น้ำแข็งบด','น้ำแข็งซอง'],names=['ภาพรวม','ติดตามรถ','จัดเส้นทาง','ลูกค้า','คนขับรถ','รถจัดส่ง','รายงานการเงิน','ประวัติการจัดส่ง','ตั้งค่า'],symbols=['layout-dashboard','map-pinned','route','users','contact','truck','chart-column','history','settings']
const logo='<div class="brand" aria-label="น้ำแข็งหลอด ทะเลทอง"><img alt="" src="wave.png"><span>น้ำแข็งหลอด<b>ทะเลทอง</b></span></div>'
function seed(){
let drivers=['สมชาย ใจดี','วิชัย ศรีสุข','ประเสริฐ มั่นคง','อนุชา แก้วทอง'].map((n,i)=>({n,a:'080000000'+i})),cars=['บก 1234','บข 5678','บน 9012','บร 3456'].map(n=>({n,a:'กรุงเทพมหานคร'})),clients=[],tasks=[]
drivers.forEach((v,i)=>{for(let j=0;j<[16,14,12,10][i];j++){
let k=clients.length,done=j<[12,9,7,4][i],n=['ร้านครัวคุณแม่','ร้านกาแฟริมคลอง','ร้านข้าวต้มเฮียตี๋','ร้านส้มตำป้านิด','ร้านลุงชัย','ตลาดสดรุ่งเรือง','ครัวบ้านสวน','ร้านน้ำปั่นน้องฟ้า','ร้านก๋วยเตี๋ยวเรือ','ร้านอาหารบ้านไทย','ร้านเจ๊หมวย','ร้านชื่นใจ','ร้านพรชัยซีฟู้ด','ร้านมุมอร่อย','ร้านป้าสมใจ','ร้านเจริญผล'][j]
clients.push({n:n+' · '+['ดุสิต','ห้วยขวาง','ธนบุรี','วัฒนา'][i],a:(j+11)+' ถนน'+['สามเสน','ประชาราษฎร์บำเพ็ญ','อิสรภาพ','สุขุมวิท'][i]+' กรุงเทพฯ',p:'02000'+String(k).padStart(4,'0')})
tasks.push({k,i,v:i,d:today(),done,q:5+k%12,t:k%3,m:k%6===3?2:k%2,b:300+k%9*65,at:done?String(7+Math.floor(j/2)).padStart(2,'0')+':'+String(j%2*30+i*4+5).padStart(2,'0'):''})
}})
clients.forEach((c,k)=>c.q=[1,2,1,3,2][k%5])
tasks.forEach((x,k)=>Object.assign(x,{i:0,v:0,q:clients[k].q,b:clients[k].q*price,t:0}))
tasks.forEach(x=>{x.done=false;x.at=""})
return {drivers:drivers.slice(0,1),cars:cars.slice(0,1),clients,tasks,closed:{},log:[],gps:{}}
}
let db=JSON.parse(localStorage.getItem(key)||'null')||seed(),page=0,day=today(),driver=0,zoom=1,watch=null,handle,query='',map
function prepareDay(){
let d=today()
if(db.prepared===d)return
if(!tasks(null,d).length&&db.cars.length){
let previous=db.tasks.map(x=>x.d).filter(v=>v<d).sort().pop()
let order=previous?tasks(null,previous).map(x=>x.k):[]
for(let k of new Set([...order,...db.clients.map((_,i)=>i)])) db.tasks.push({d,k,v:0,i:0})
}
db.prepared=d
}
function save(msg){localStorage.setItem(key,JSON.stringify(db));D.close();render();if(msg){$('#notice').textContent=msg;clearTimeout(handle);handle=setTimeout(()=>$('#notice').textContent='',2500)}}
onstorage=e=>{if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);if(role==='admin'){D.close();render()}}}
function go(p){if(role!=='admin')return;page=p;query='';zoom=1;day=today();document.body.className='';D.close();render();scrollTo(0,0)}
const tasks=(i,d=day)=>db.tasks.filter(x=>x.d===d&&(i==null||x.i===i)),done=a=>a.filter(x=>x.done),pending=a=>a.filter(x=>!x.done),sum=(a,m)=>done(a).reduce((s,x)=>s+(m==null||m===x.m?x.b:0),0),client=x=>x?esc(db.clients[x.k].n):'ไม่มี',person=i=>esc(db.drivers[i].n),plate=x=>esc(db.cars[x.v].n),closed=i=>db.closed[day+'_'+i],active=()=>db.drivers.map((_,i)=>i).filter(i=>tasks(i).length&&!closed(i)),idx=x=>db.tasks.indexOf(x),color=i=>colors[i%4],status=x=>tag(methods[x.m],['','blue','amber'][x.m]),cal=()=>'<button class="date" onclick="this.querySelector(\'input\').showPicker?.()">'+I('calendar-days')+date(day)+I('chevron-down')+'<input aria-label="เลือกวันที่" type=date value="'+day+'" onchange="if(this.value){day=this.value;render()}"></button>'
function modal(title,html,fn,submit='บันทึก'){D.innerHTML='<div class="between"><h2>'+title+'</h2>'+B('','D.close()','flat','x')+'</div><form>'+html+(fn?'<button class="primary">'+submit+'</button>':'')+'</form>';D.onsubmit=e=>{e.preventDefault();if(fn)fn(Object.fromEntries(new FormData(e.target)))};D.showModal();icons()}
function table(h,rows){return '<div class="scroll"><table><thead><tr>'+h.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(rows.length?'':'<p class="pad muted">ยังไม่มีรายการ</p>')}
function box(t,body,extra=''){return '<div class="box"><div class="head"><h2>'+t+'</h2>'+extra+'</div>'+body+'</div>'}
function stats(){let a=tasks(),s=sum(a),p=sum(a,2)
return '<div class="cards">'+[['truck','รถกำลังจัดส่ง',active().length,'คัน','จากทั้งหมด '+db.cars.length+' คัน'],['circle-check','ส่งสำเร็จ',done(a).length,'ราย','รอจัดส่ง '+pending(a).length+' ราย'],['wallet','ยอดขาย','฿'+money(s),'','รับแล้ว ฿'+money(s-p)],['clock','ยอดค้างชำระ','฿'+money(p),'',done(a).filter(x=>x.m===2).length+' รายการ']].map(([ic,t,n,u,l],i)=>{let c=color(i),points=['0,34 12,30 21,31 34,18 44,23 54,14 62,18 76,7 86,12 100,3','0,35 14,33 23,21 34,26 47,15 55,20 64,16 73,18 85,7 92,9 100,3','0,33 10,29 21,32 31,22 41,26 53,13 64,21 76,12 84,16 100,3','0,29 13,20 22,26 35,13 47,20 55,16 69,27 80,18 89,23 100,9'][i]
return '<div class="box stat"><div class="row"><div class="icon" style="background:'+c+'16;color:'+c+'">'+I(ic)+'</div>'+t+'</div><div class="num">'+n+' <span>'+u+'</span></div><small>'+l+'</small>'+(a.length?'<svg class="spark" aria-hidden="true" viewBox="0 0 100 45"><defs><linearGradient id="g'+i+'" x2="0" y2="1"><stop stop-color="'+c+'" stop-opacity=".22"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></linearGradient></defs><polygon points="0,45 '+points+' 100,45" fill="url(#g'+i+')"/><polyline points="'+points+'" stroke="'+c+'" fill="none" stroke-width="2.5" stroke-linejoin="round"/></svg>':'')+'</div>'}).join('')+'</div>'}
const field=(l,k,v='',attrs='')=>'<label>'+l+'<input required name="'+k+'" value="'+esc(v)+'" '+attrs+'></label>',sel=(l,k,a,v=0,change='')=>'<label>'+l+'<select required name="'+k+'" onchange="'+change+'">'+a.map((x,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+esc(x.n??x)+'</option>').join('')+'</select></label>',pick=()=>sel('เลือกคนขับ','i',db.drivers,driver,'driver=+this.value;render()'),list=()=>db[['clients','drivers','cars'][page-3]]
function edit(i){let editing=page,a=list(),x=a[i]||{};modal((x.n?'แก้ไข':'เพิ่ม')+names[page],field(page===5?'ทะเบียนรถ':'ชื่อ','n',x.n)+field(['ที่อยู่','เบอร์โทรศัพท์','จังหวัด'][page-3],'a',x.a)+(page===3?field('เบอร์โทรศัพท์','p',x.p)+field('จำนวนประจำ (ลูก) · ลูกละ 45 บาท','q',x.q||1,'type=number min=1 max=99999')+extras(x):''),o=>{if(!o.n.trim()||a.some(z=>z!==x&&z.n===o.n))return alert('กรุณาใช้ชื่อหรือทะเบียนที่ไม่ซ้ำ');if(editing===3){if(!validate(o))return;o.sample=x.sample&&x.lat===o.lat&&x.lng===o.lng;o.q=+o.q;}if(x.n)Object.assign(x,o);else a.push(o);save('บันทึกแล้ว')});if(editing===3)picker(x)}
function deleteEntry(i){let a=list(),k=['k','i','v'][page-3];if(db.tasks.some(x=>x[k]===i)||page===4&&a.length===1)return alert('ไม่สามารถลบข้อมูลที่ใช้งานอยู่');if(confirm('ยืนยันการลบข้อมูล?')){a.splice(i,1);db.tasks.forEach(x=>{if(x[k]>i)x[k]--});driver=0;save()}}
function directory(){return box(names[page]+'ทั้งหมด', '<div class="pad"><input type=search placeholder="ค้นหาชื่อ เบอร์โทร หรือทะเบียน" oninput="document.querySelectorAll(\'tbody tr\').forEach(r=>r.hidden=!r.textContent.includes(this.value))"></div>'+table(['ชื่อลูกค้า|ที่อยู่|โทรศัพท์|จำนวนประจำ|จัดการ','ชื่อคนขับ|โทรศัพท์|จัดการ','ทะเบียนรถ|จังหวัด|จัดการ'][page-3],list().map((x,i)=>[esc(x.n),esc(x.a),...(page===3?[esc(x.p),x.q+' ลูก · ฿'+money(x.q*price)]:[]),B('แก้ไข','edit('+i+')','flat','pencil')+B('','deleteEntry('+i+')','flat','trash-2')])),page===5&&list().length?tag('รถประจำ 1 คัน','blue'):B('เพิ่ม'+names[page],'edit()','primary','plus'))}
function add(){let a=tasks(driver),cs=db.clients.filter((_,k)=>!tasks().some(x=>x.k===k)),vs=db.cars.filter((_,v)=>a.length?a[0].v===v:!tasks().some(x=>x.v===v))
if(!cs.length||!vs.length)return alert('ไม่มีลูกค้าหรือรถว่างในวันนี้ กรุณาเพิ่มข้อมูลหรือเลือกวันอื่น')
modal('เพิ่มจุดส่ง • '+person(driver),sel('รถจัดส่ง','v',vs)+sel('ลูกค้า','k',cs),o=>{db.tasks.push({i:driver,k:db.clients.indexOf(cs[o.k]),v:db.cars.indexOf(vs[o.v]),d:day});save('เพิ่มจุดส่งแล้ว')})}
function move(j,v){let a=pending(tasks(driver)),x=a[j],y=a[j+v];if(x.arr||y?.arr)return;if(!v){if(confirm('นำลูกค้าออกจากรอบนี้?')){let pos=idx(x);db.tasks.splice(pos,1);db.log.forEach(l=>{if(l.j>pos)l.j--})}}else if(y){let l=idx(x),r=idx(y);[db.tasks[l],db.tasks[r]]=[y,x]}save()}
function route(mobile=false){let a=tasks(driver),p=pending(a)
return box('ลำดับการส่ง'+(a.length?' • '+plate(a[0]):''),[...done(a),...p].map((x,j)=>{let k=p.indexOf(x);return '<div class="head"><div><b>'+(j+1)+'. '+client(x)+'</b><small>'+esc(db.clients[x.k].a)+' · '+(x.done?x.q:db.clients[x.k].q)+' ลูก</small></div>'+(x.done?tag('ส่งแล้ว '+x.at):mobile||x.arr?tag(x.arr?'ถึงแล้ว':k?'รอส่ง':'จุดถัดไป','blue'):'<div class="row">'+(k&&!p[k-1].arr?B('','move('+k+',-1)','','arrow-up'):'')+(k<p.length-1?B('','move('+k+',1)','','arrow-down'):'')+B('','move('+k+',0)','flat','trash-2')+'</div>')+'</div>'}).join('')||'<p class="pad">ยังไม่มีงาน</p>',mobile?'':closed(driver)?tag('ปิดรอบแล้ว'):B('เพิ่มจุดส่ง','add()','primary','plus'))}
function historyBox(short=false){let a=done(tasks()).sort((a,b)=>b.at.localeCompare(a.at));return box(short?'การจัดส่งล่าสุด':'รายการจัดส่งสำเร็จ',table('เวลา|ลูกค้า|คนขับรถ|จำนวน|ยอดขาย|การชำระเงิน|รายละเอียด',(short?a.slice(0,6):a).map(x=>[x.at+' น.',client(x),person(x.i),x.q+' ลูก','฿'+money(x.b),status(x),B('ดูรายการ','record('+idx(x)+')','flat')])),short?B('ดูทั้งหมด','page=7;render()','flat'):tag(a.length+' รายการ','blue'))}
function record(j){let x=db.tasks[j];modal('รายละเอียดการจัดส่ง','<div class="stack pad"><b>'+client(x)+'</b><p>'+date(x.d)+' • '+x.at+' น.</p><p>'+person(x.i)+' • '+plate(x)+'</p><p>'+types[x.t]+' × '+x.q+' ลูก</p><p>'+esc(x.memo)+'</p><h2>฿'+money(x.b)+' '+status(x)+'</h2></div>'+B('แก้ไขยอดหรือรับชำระ','payment('+j+',true)','wide','pencil')+db.log.filter(l=>l.j===j).map(l=>'<p class="pad muted">'+esc(l.text)+'</p>').join(''))}
function adjust(delta){
let el=D.querySelector('[name=q]')
el.value=Math.max(1,Math.min(99999,(+el.value||0)+delta))
quote()
}
function quote(){
let el=D.querySelector('[name=q]')
$('#amount').textContent=el.value&&el.validity.valid?'฿'+money(el.value*price):'กรุณาระบุจำนวนลูก'
}
function quantity(x,fix){
let usual=db.clients[x.k].q,n=fix?x.q:usual
return '<div class="quote"><div class="between"><b>ปกติ '+usual+' ลูก</b><span>ลูกละ 45 บาท</span></div><div class="row count">'+B('ลด 1','adjust(-1)')+'<input aria-label="จำนวนลูกที่ส่ง" required type=number name=q min=1 max=99999 value="'+n+'">'+B('+1 ลูก','adjust(1)','primary')+'</div><div class="between">ยอดขาย <strong id="amount">฿'+money(n*price)+'</strong></div></div><small>เปลี่ยนเฉพาะรายการนี้ จำนวนประจำยังเท่าเดิม</small>'
}
D.addEventListener('input',e=>{if(e.target.name==='q'&&$('#amount'))quote()})
function payment(j,fix=false){let x=db.tasks[j];if(role!=='admin'||!fix||!x||!!x.done!==fix)return
modal(fix?'แก้ไขรายการรับเงิน':'บันทึกการจัดส่ง','<p>'+client(x)+'</p>'+(fix?'':sel('ประเภทน้ำแข็ง','t',types))+quantity(x,fix)+sel('วิธีชำระเงิน','m',methods,fix?x.m:0)+(fix?field('เหตุผลในการแก้ไข','reason'):''),async o=>{
let update=()=>{let fresh=JSON.parse(localStorage.getItem(key)),z=fresh.tasks[j];if(!z||JSON.stringify(z)!==JSON.stringify(x)||!!z.done!==fix){db=fresh;save('รายการเปลี่ยนแปลงแล้ว กรุณาตรวจสอบ');return}
if(fix)fresh.log.unshift({j,text:date(today())+' '+time()+' ผู้ดูแล • '+methods[z.m]+' ฿'+money(z.b)+' → '+methods[o.m]+' ฿'+money(o.q*price)+' • '+o.reason})
else Object.assign(z,{q:+o.q,t:+o.t,at:time(),done:true})
Object.assign(z,{m:+o.m,q:+o.q,b:+o.q*price});db=fresh;save(fix?'แก้ไขแล้ว':'ส่งสำเร็จและบันทึกยอดแล้ว')}
if(navigator.locks)await navigator.locks.request(key,update);else update()
},fix?'ยืนยันการแก้ไข':'ยืนยันส่งและบันทึกยอด')}
function report(){let a=tasks();return box('ยอดเงินรายคนขับ',table('คนขับรถ|ส่งแล้ว|เงินสด|เงินโอน|ค้างชำระ|ยอดขาย|สถานะ',db.drivers.map((_,i)=>{let t=tasks(i);return [person(i),done(t).length,...[0,1,2,null].map(m=>'฿'+money(sum(t,m))),closed(i)?tag('ปิดรอบแล้ว'):t.length?tag('เปิดรอบ','blue'):'–']}).concat([['รวม',done(a).length,...[0,1,2,null].map(m=>'฿'+money(sum(a,m))),'']])) )+'<br>'+box('ประวัติการแก้ไขยอดเงิน',db.log.map(l=>'<div class="pad">'+client(db.tasks[l.j])+' • '+esc(l.text)+'</div>').join('')||'<p class="pad muted">ยังไม่มีการแก้ไข</p>')}
function reset(){if(confirm('ลบการเปลี่ยนแปลงทั้งหมดและเริ่มข้อมูลจำลองใหม่?')){db=seed();initData();prepareDay();driver=0;go(0);save('เริ่มข้อมูลใหม่แล้ว')}}
function render(){
if(map){map.remove();map=null}
if(!role)return login()
if(role==='driver'){page=9;document.body.className='driver';$('#app').innerHTML=mobile();useMap();tripClock();icons();return}
if(page===9)page=0
let nav=i=>B(names[i],'go('+i+')','nav '+(page===i?'active':''),symbols[i])
$('#app').innerHTML='<aside>'+logo+[0,1,2,3,4,5,6,7].map(i=>({3:'<div class="group">จัดการข้อมูล</div>',6:'<div class="group">รายงาน</div>'}[i]||'')+nav(i)).join('')+'<div class="bottom">'+nav(8)+'</div></aside><div class="shade" onclick="document.body.classList.toggle(\'collapsed\')"></div><main><header><div class="row">'+B('','document.body.classList.toggle(\'collapsed\')','flat','panel-left')+'<span class="desktop">น้ำแข็งหลอด ทะเลทอง</span></div><div class="row">'+tag('ข้อมูลจำลอง','amber')+B('ออกจากระบบ','logout()','','log-out')+'<div class="avatar">A</div><b class="desktop">ผู้ดูแลระบบ</b></div></header><section><div class="between"><h1>'+(page?names[page]:'ภาพรวมการจัดส่ง')+'</h1>'+([0,1,2,6,7].includes(page)?cal():'')+'</div>'+(page<2?overview():page===2?'<br>'+route():page<=5?'<br>'+directory():page===6?stats()+report():page===7?'<br>'+historyBox():'<br><div class="box pad stack"><h2>โหมดทดลอง</h2><p>ข้อมูลทั้งหมดเก็บในเบราว์เซอร์เครื่องนี้ ผู้ทดลองสลับบทบาทและคนขับได้ ยังไม่ได้เชื่อมต่อฐานข้อมูลหรือระบบยืนยันตัวตน</p><p>พิกัดร้านตัวอย่างและเส้นเชื่อมแสดงลำดับส่งเท่านั้น เปลี่ยนพิกัดและเพิ่มภาพหน้าร้านที่เมนูลูกค้า</p>'+B('เริ่มข้อมูลจำลองใหม่','reset()','','refresh-cw')+'</div>')+'</section></main>'
icons()
if(page<2)drawMap()
}
let lastPos=null,role='',choice='admin',releaseLock,selected=0,gpsMsg='',currMarkers=[],truckPin,viewRow=-1,drafts={},gpsActive=false
const style=document.createElement('style')
style.textContent=`
body{font-family:Thai,Arial,sans-serif}
.auth{min-height:100svh;display:grid;grid-template-columns:1.08fr 1fr;background:white}
.art{position:relative;overflow:hidden;background:linear-gradient(155deg,#102b46,#1056a2 66%,#54a9ef);color:white;padding:5vh 5vw 0;min-height:640px}
.art .brand,.driver .brand{padding:0}.art h1{font-size:clamp(30px,3.2vw,58px);line-height:1.32;margin:9vh 0 12px;letter-spacing:-.6px}.art p{color:#d4ecff;font-size:17px}
.scene{position:absolute;width:100%;height:auto;bottom:-1px;left:0;max-height:58%}
.entry{width:min(420px,82%);margin:auto;padding:36px 0}.entry h1{font-size:30px;margin-bottom:4px}.entry p{color:#62768b;margin-bottom:23px}.entry label{font-size:15px;font-weight:600;color:#183651;margin:16px 0}.entry input,.entry button{min-height:52px}.entry input{font-weight:400;padding:12px;border-radius:12px}.entry input:focus{outline:2px solid #1676db}.roles{display:grid;grid-template-columns:1fr 1fr;gap:12px}.roles button{flex-direction:column;gap:7px;font-size:16px;color:#50677d;position:relative;padding:16px 5px;border-radius:14px}.roles svg{width:27px;height:27px}.roles .chosen,.pay .chosen{background:#eef7ff;border:1px solid #1676db;box-shadow:inset 0 0 0 1px #1676db;color:#065ebc}.chosen:after{content:'✓';border-radius:50%;color:white;background:#1676db;position:absolute;right:8px;top:8px;width:17px;height:17px;font: bold 12px/17px Arial}
.entry .primary,.driver .primary{border-radius:12px;box-shadow:0 5px 14px #1676db20;font-size:17px}.tip{background:#f2f7fc;border-radius:12px;padding:13px 16px;margin-top:18px;font-size:14px;color:#46637e}.tip b{color:#124b83}.error{color:#b52d23;font-size:14px}.entry .primary{margin-top:4px}.entry summary{cursor:pointer}.entry details div{margin-top:6px}
.over{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(325px,1fr);gap:16px;margin:16px 0}.geo{height:410px;background:linear-gradient(130deg,#dcecf6,#eff6fb);z-index:1}.pt{background:white;border:2px solid #1676db;border-radius:20px;text-align:center;color:#125da8;font:bold 13px/25px Arial;box-shadow:0 2px 5px #102b4640}.pt.delivered{background:#098562;border-color:white;color:white}.pt.owed{background:#bd6606;border-color:white;color:white}.pt.truck{background:#102b46;border:3px solid white;color:white;display:grid;place-items:center}.pt.focus{outline:4px solid #459afd70}.stops{max-height:384px;overflow:auto}.stop{border:0;border-bottom:1px solid #e2eaf2;border-radius:0;width:100%;display:flex;justify-content:start;white-space:normal;text-align:left;padding:13px}.stop.selected{background:#edf6ff}.stop span:last-child{margin-left:auto}.stop small{font-weight:400;overflow-wrap:anywhere}.stop .avatar{flex:none;width:32px;height:32px}.legend{font-size:13px;color:#53677d;display:flex;flex-wrap:wrap;gap:10px;padding:10px 14px}.driver main{max-width:620px;margin:auto}.driver section{padding:16px}.driver header{padding:0 17px;border:0}.driver .brand svg{display:block;width:28px}.driver .brand{gap:7px}.trip{padding:15px 18px;background:#102b46;color:white;border-radius:16px}.trip .progress{margin:12px 0;background:#34536b}.trip small{color:#c5e4ff}.trip .flat{color:#d8efff;padding:0;min-height:30px}.trip .flat:hover{background:#194361}.store{padding:18px}.store h2{font-size:21px;margin:7px 0}.store .row>*{flex:1}.store .tip{margin:12px 0}.store iframe,.store img,.store .photo{border-radius:12px;display:block;width:100%;height:180px;object-fit:cover;border:none;background:#eff6ff;margin:12px 0}.store .photo{background:linear-gradient(125deg,#d9efff,#f2f9ff);display:grid;place-items:center;align-content:center;gap:6px;color:#315c85;height:134px}.photo svg{height:30px;width:30px}.pay{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:9px 0 14px}.pay button{position:relative;display:grid;justify-items:center;padding:15px 2px 10px;font-size:15px;gap:5px}.pay .chosen:after{right:3px;top:3px}.driver .count button{flex:0 0 52px;padding:0;font-size:25px}.driver .count b{text-align:center;font-size:23px}.driver .quote{padding:14px}.driver .count{margin:10px 0}.slider{background:#10745c;position:relative;display:grid;align-items:center;border-radius:35px;color:white;min-height:60px;text-align:center;font-weight:600;padding-left:32px;overflow:hidden}.slider input{appearance:none;position:absolute;inset:0;width:100%;height:100%;margin:0;background:transparent;border:0;padding:5px;cursor:grab;touch-action:none}.slider input::-webkit-slider-thumb{appearance:none;background:white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'%3E%3Cpath d='M6 6l7 7-7 7m8-14 7 7-7 7' stroke='%2310745c' fill='none' stroke-width='3'/%3E%3C/svg%3E") center no-repeat;height:50px;width:50px;border-radius:50%}.slider input::-moz-range-thumb{width:48px;height:48px;border-radius:50%;background:white}.slider:has(input:disabled){background:#8196a8}.driver button:disabled{opacity:.42;cursor:default}.driver .wide{min-height:54px}.driver footer{display:grid;grid-template-columns:1fr 1fr;gap:12px}.driver footer button{font-size:16px}.note{color:#965200;background:#fff6df;padding:10px 12px;border-radius:9px;overflow-wrap:anywhere;font-size:14px;margin:8px 0}.driver .box{margin:12px 0}.driver label{font-size:15px}.driver select{margin-bottom:10px}.driver input{font-size:16px}.mini{height:200px;border-radius:12px}.driver .between{gap:5px}.driver small{font-size:14px}.driver .brand{color:#102b46}.driver .step{font-weight:600;color:#126ec6;font-size:14px}.driver .box h2{overflow-wrap:anywhere}.num{font-size:clamp(21px,2.15vw,32px)}.cards .stat{padding:16px}.cards .stat small{font-size:14px}.cards .stat .row{color:#405c78}.driver .tip{margin-top:9px}.geo .leaflet-control a{min-height:30px;padding:0}.leaflet-control-attribution a{padding:0;background:none;border:0;min-height:0;display:inline;font-size:12px}.leaflet-container{font-family:Thai,Arial,sans-serif}
@media(max-width:850px){.auth{display:block}.art{min-height:0;height:185px;padding:26px 6%}.art .brand{font-size:23px}.art h1{font-size:22px;margin-top:20px}.art p{display:none}.scene{width:54%;left:auto;right:-3%;max-height:none}.entry{width:min(440px,89%);padding:22px 0}.entry h1{font-size:24px}.entry p{font-size:14px;margin-bottom:15px}.roles button{padding:12px 0}.entry label{margin:12px 0}.over{grid-template-columns:100%}.geo{height:320px}.cards .stat{padding:12px}.cards .stat small{font-size:12px}.legend{gap:7px}.driver section{padding:12px}.store{padding:15px}}
@media(max-width:470px){.art{height:148px;padding:20px}.art h1{font-size:18px;margin-top:13px}.scene{width:57%}.art .brand svg{width:29px;height:29px}.driver .count button{flex-basis:46px}.driver .store .row a{padding:9px 4px}.entry .tip{font-size:13px}}
`
style.textContent+=`
body{--blue:#1b64bf}
.art{background:linear-gradient(155deg,#152457,#1b4188 58%,#4ca2e8)}
aside,.trip{background:#142858}
.brand,.driver .brand{font:600 14px/1.25 Thai,Arial,sans-serif;letter-spacing:0;gap:10px;white-space:nowrap}
.brand b{display:block;font-size:24px;line-height:1.15}
.brand img{width:68px;height:auto;display:block;mix-blend-mode:multiply}
.art .brand img,aside .brand img{filter:grayscale(1) invert(1) brightness(1.4);mix-blend-mode:screen}
.art .brand{font-size:19px;gap:15px}.art .brand img{width:108px}.art .brand b{font-size:36px}
aside .brand{padding:24px 4px 29px;gap:8px}
.driver .brand{color:#192e6b;font-size:12px;gap:6px}.driver .brand b{font-size:20px}.driver .brand img{width:59px}
@media(max-width:850px){.art .brand{font-size:14px;gap:8px}.art .brand img{width:72px}.art .brand b{font-size:24px}}
@media(max-width:470px){.art .brand{font-size:12px}.art .brand b{font-size:21px}.art .brand img{width:60px}.art h1{margin-top:16px}.driver header{padding:0 12px}}
`
document.head.append(style)
const scene=`<svg class="scene" viewBox="0 0 720 490" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
<defs><linearGradient id="ice" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bee6ff"/></linearGradient><linearGradient id="cab" x2=".5" y2="1"><stop stop-color="#58dbff"/><stop offset="1" stop-color="#1275da"/></linearGradient><g id="wheel"><circle r="43" fill="#132941"/><circle r="32" fill="#29465e"/><circle r="22" fill="#cceaff"/><circle r="10" fill="#80a4c2"/></g><g id="pine"><path fill="#2465a3" d="M0 0l-23 62h12l-24 45h70L11 62h12Z"/><path fill="#8fd3ff" d="M0 0l-23 62L0 44l23 18Z"/></g></defs>
<circle cx="529" cy="150" r="110" fill="#9de4ff" opacity=".2"/><circle cx="529" cy="150" r="87" fill="#c7f5ff"/>
<path d="M0 275L122 110 225 211 349 70 513 235 647 123 720 193V490H0" fill="#81c4f5"/><path d="M122 110L52 203 125 166 161 193 147 157 225 211ZM349 70L237 198 328 140 362 181 374 141 460 184ZM647 123L570 187 631 164 655 198 664 160 720 193Z" fill="#e4f7ff"/>
<path d="M0 240Q130 201 332 281T720 215V490H0" fill="#b4defb"/><use href="#pine" x="32" y="184"/><use href="#pine" x="91" y="225"/><use href="#pine" x="662" y="192"/><path d="M0 283Q182 339 423 299T720 280V490H0" fill="url(#ice)"/>
<path d="M-20 397Q345 332 751 358" fill="none" stroke="#85bae6" stroke-width="92"/><path d="M-20 410Q345 349 751 375" fill="none" stroke="#f3fbff" stroke-width="6" stroke-dasharray="64 40"/>
<ellipse cx="370" cy="362" rx="244" ry="20" fill="#27578d" opacity=".32"/>
<g transform="rotate(-3 365 300)"><rect x="138" y="144" width="296" height="173" rx="12" fill="url(#ice)"/><path d="M146 294H432V317H146Z" fill="#7eb8e3"/><rect x="142" y="314" width="418" height="24" rx="8" fill="#16385d"/><path d="M442 329V190Q443 177 461 177H521Q534 177 542 191L580 257 604 268Q615 273 615 292V329Z" fill="url(#cab)"/><path d="M463 199H523L556 255H463Z" fill="#133d6a"/><path d="M476 199L541 247 513 199" fill="#326598"/><rect x="462" y="267" width="25" height="7" rx="3" fill="#14395e"/><rect x="584" y="284" width="31" height="16" rx="5" fill="#ffe595"/><rect x="572" y="318" width="51" height="16" rx="5" fill="#e0f2ff"/><use href="#wheel" x="223" y="335"/><use href="#wheel" x="518" y="335"/><image href="wave.png" x="218" y="159" width="134" height="68" style="mix-blend-mode:multiply"/><text x="285" y="272" text-anchor="middle" fill="#192e6b" font-family="Thai,sans-serif" font-weight="700" font-size="42">ทะเลทอง</text></g>
<g fill="white">${Array.from({length:32},(_,i)=>'<circle cx="'+(i*131%720)+'" cy="'+(i*37%130)+'" r="'+(i%3+1)+'"/>').join('')}</g></svg>`
function login(){
 document.body.className=''
 $('#app').innerHTML=`<div class="auth"><div class="art">${logo}<h1>จัดส่งน้ำแข็ง<br>ง่ายทุกเส้นทาง</h1><p>ติดตามรถ จัดการร้านค้า และบันทึกการส่งในที่เดียว</p>${scene}</div>
 <form class="entry" id="login"><h1>เข้าสู่ระบบ</h1><p>เลือกบทบาทของคุณเพื่อเริ่มงาน</p><div class="roles">${['admin','driver'].map((r,i)=>B(i?'คนขับรถ':'ผู้ดูแลระบบ',"choice='"+r+"';login()",choice===r?'chosen':'',i?'truck':'layout-dashboard')).join('')}</div>
 ${field('ชื่อผู้ใช้','user','','autocomplete="off" autocapitalize="none" placeholder="กรอกชื่อผู้ใช้"')}${field('รหัสผ่าน','pass','','type=password autocomplete="off" placeholder="กรอกรหัสผ่าน"')}
 <p class="error" id="err" role="alert"></p><button class="primary">เข้าสู่ระบบ</button>
 <details class="tip" open><summary>บัญชีทดลอง · ใช้ข้อมูลจำลองเท่านั้น</summary><div>ชื่อผู้ใช้ <b>${choice}</b>　รหัสผ่าน <b>1234</b></div><small>เปิดได้ทีละบทบาทในเบราว์เซอร์นี้</small>${choice==='driver'?'<small>เมื่ออนุญาต GPS ระบบเก็บพิกัดล่าสุดให้ผู้ดูแลดูในแท็บนี้จนปิดแท็บ</small>':''}</details></form></div>`
 icons()
 $('#login').onsubmit=e=>{e.preventDefault();let f=e.target.elements;if(f.user.value.trim()!==choice||f.pass.value!=='1234')return $('#err').textContent='ชื่อผู้ใช้หรือรหัสผ่านไม่ตรงกับบทบาทที่เลือก'
 if(navigator.locks)navigator.locks.request(key+'-login',{ifAvailable:true},l=>{if(!l){$('#err').textContent='มีผู้ใช้ในแท็บอื่น กรุณาออกจากระบบที่แท็บนั้นก่อน';return}return new Promise(resolve=>{releaseLock=resolve;enter()})});else enter()}
}
function keepPoint(){
 if(lastPos&&role==='driver')sessionStorage.setItem(key+'-point',JSON.stringify({pos:lastPos,day:today(),at:time()}))
}
function lastGPS(){let g=JSON.parse(sessionStorage.getItem(key+'-point')||'null');return g?.day===day?g:null}
function enter(){
 db=JSON.parse(localStorage.getItem(key)||'null')||seed();initData();prepareDay()
 role=choice;day=today();driver=0;drafts={};selected=0;viewRow=-1;page=role==='admin'?0:9
 let a=tasks(0);selected=Math.max(0,a.indexOf(current(a)));if(!pending(a).length)selected=a.length
 if(role==='driver'){db.starts??={};if(pending(a).length)db.starts[day]??=time();startGPS()}save();scrollTo(0,0)
}
function logout(){stopGPS();role='';D.close();releaseLock?.();releaseLock=null;render();scrollTo(0,0)}
addEventListener('pagehide',()=>{if(role)logout()})
function initData(){
 db.clients.forEach((c,i)=>{if(c.lat==null){let row=Math.floor(i/9),col=i%9;c.lat=13.78-row*.008;c.lng=100.49+(row%2?8-col:col)*.008;c.sample=true}})
 if(!db.notesReady){db.clients[0].note='ส่งประตูข้างร้าน';db.clients[3].note='โทรแจ้งก่อนถึงร้าน';db.notesReady=true}
}
function extras(c){return '<label>หมายเหตุประจำร้าน<input name=note value="'+esc(c.note)+'" placeholder="เช่น วางไว้หลังร้าน"></label>'+field('ละติจูด','lat',c.lat,'type=number step=any min=-90 max=90')+field('ลองจิจูด','lng',c.lng,'type=number step=any min=-180 max=180')+'<small>คัดลอกพิกัดจาก Google Maps หรือเลือกจุดบนแผนที่</small><div id="picker" class="mini"></div><label>ภาพ Street View ของร้าน<input name=embed value="'+esc(c.embed)+'" placeholder="วางโค้ดฝังแผนที่จาก Google Maps"></label><small>เปิด Street View ที่หน้าร้าน เลือกแชร์ แล้วคัดลอก HTML สำหรับฝังแผนที่</small>'}
function picker(c){let pos=[c.lat??13.755,c.lng??100.52],m=L.map('picker',{zoomAnimation:false}).setView(pos,15);tiles(m);let pin=L.circleMarker(pos).addTo(m);m.on('click',e=>{pin.setLatLng(e.latlng);for(let k of ['lat','lng'])D.querySelector('[name='+k+']').value=e.latlng[k].toFixed(6)})}
function validate(o){
 o.lat=+o.lat;o.lng=+o.lng;o.embed=o.embed.trim()
 if(o.embed){let src=o.embed.match(/src=["']([^"']+)/)?.[1]||o.embed;if(!/^https:\/\/www\.google\.com\/maps\/embed\?pb=/.test(src)){alert('กรุณาใช้โค้ดฝังจาก Google Maps');return false}o.embed=src}
 return true
}
const shop=x=>db.clients[x.k],point=x=>[shop(x).lat,shop(x).lng],amount=x=>x.done?x.b:price*(+shop(x).q||1)
function linkMap(x){return '<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+point(x).map(n=>Number(n).toFixed(6)).join(',')+'">'+I('navigation')+'นำทาง</a>'}
function tiles(m){L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(m)}
const current=a=>a.find(x=>!x.done&&x.arr)||a.find(x=>!x.done)
function overview(){
 let a=tasks(0),x=current(a),y=pending(a).find(z=>z!==x),paid=sum(a)-sum(a,2)
 let cards=[['truck','จัดส่งแล้ว',done(a).length+' / '+a.length,'เหลือ '+pending(a).length+' ร้าน'],['wallet','รับเงินแล้ว','฿'+money(paid),done(a).filter(v=>v.m!==2).length+' ร้าน'],['coins','ยอดขาย','฿'+money(sum(a)),'รวม '+done(a).reduce((s,v)=>s+v.q,0)+' ลูก'],['clock','ค้างชำระ','฿'+money(sum(a,2)),done(a).filter(v=>v.m===2).length+' ร้าน']]
 return '<div class="cards">'+cards.map(([i,t,v,h],k)=>'<div class="box stat"><div class="row"><div class="icon" style="color:'+color(k)+';background:'+color(k)+'17">'+I(i)+'</div>'+t+'</div><div class="num">'+v+'</div><small>'+h+'</small></div>').join('')+'</div>'+
 '<div class="trip"><div class="between"><div class="row">'+I('truck')+'<b>'+(a.length?plate(a[0]):'รถจัดส่ง')+'</b> '+(x?tag(x.arr?'ถึงร้านแล้ว':'จุดส่งถัดไป','blue'):'')+'</div><small>'+(a.length?person(0):'')+'</small></div><h2 style="margin:8px 0">'+(x?client(x):a.length?'ส่งครบแล้ว':'ไม่มีงานวันนี้')+'</h2><small>ถัดไป · '+client(y)+'</small>'+(x&&shop(x).note?'<div class="note">'+esc(shop(x).note)+'</div>':'')+'</div>'+
 '<div class="over">'+box('แผนที่เส้นทางส่ง','<div class="geo" id="geo"></div><div class="legend"><b style="color:#098562">● ส่งแล้ว</b><b style="color:#bd6606">● ค้างชำระ</b><b style="color:#1676db">● รอส่ง</b> รถแสดงจุดงานตามสถานะ</div><small class="pad" style="padding-top:0">เส้นเชื่อมตามลำดับร้าน · พิกัดตัวอย่างจนกว่าจะแก้ไข</small>',(lastGPS()?B('GPS '+lastGPS().at,'map.setView(lastGPS().pos,16)','flat','locate-fixed'):'')+B('ดูทั้งหมด','fitRoute()','flat','expand'))+
 box('จุดส่งสินค้า','<div style="padding:10px"><input type=search placeholder="ค้นหาร้านหรือหมายเหตุ" oninput="filterShops(this.value)"></div><div class="stops">'+a.map((z,i)=>'<button id="s'+i+'" class="stop" onclick="focusShop('+i+')"><div class="avatar">'+(i+1)+'</div><div>'+client(z)+'<small>'+(z.done?methods[z.m]:z.arr?'ถึงแล้ว':'รอส่ง')+' · ฿'+money(amount(z))+'</small><small>'+esc([shop(z).note,z.memo].filter(Boolean).join(' · '))+'</small></div>'+tag(z.done?(z.m===2?'ค้าง':'รับแล้ว'):z===x?'ปัจจุบัน':'รอส่ง',z.done?(z.m===2?'amber':''):'blue')+'</button>').join('')+'</div>',tag(a.length+' ร้าน','gray'))+'</div>'+historyBox(true)
}
function filterShops(q){document.querySelectorAll('.stop').forEach(b=>b.style.display=b.textContent.includes(q)?'':'none')}
function fitRoute(){let a=tasks(0);if(a.length)map.fitBounds(a.map(point),{padding:[35,35],maxZoom:16});else map.setView([13.755,100.52],12)}
function drawMap(){
 map=L.map('geo',{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false});tiles(map);let a=tasks(0),x=current(a);fitRoute()
 L.polyline(a.map(point),{color:'#fff',weight:8}).addTo(map)
 L.polyline(a.map(point),{color:'#1676db',weight:4}).addTo(map)
 currMarkers=a.map((z,i)=>L.marker(point(z),{title:shop(z).n,icon:L.divIcon({className:'pt '+(z.done?z.m===2?'owed':'delivered':''),html:String(i+1),iconSize:[29,29]})}).addTo(map).on('click',()=>focusShop(i)))
 if(x)L.marker(point(x),{zIndexOffset:900,icon:L.divIcon({className:'pt truck',iconSize:[37,37],iconAnchor:[18,50],html:I('truck')})}).addTo(map).on('click',()=>focusShop(a.indexOf(x)))
 if(lastGPS())L.circleMarker(lastGPS().pos,{radius:10,color:'white',fillColor:'#1676db',fillOpacity:1}).bindTooltip('พิกัดล่าสุด '+lastGPS().at+' น.').addTo(map)
 let b=$('#s'+a.indexOf(x));if(b){b.classList.add('selected');b.parentNode.scrollTop=b.offsetTop-b.parentNode.firstElementChild.offsetTop}
 icons()
}
function focusShop(i){
 let x=tasks(0)[i],c=shop(x),b=$('#s'+i)
 document.querySelectorAll('.stop').forEach(r=>r.classList.remove('selected'));b.classList.add('selected')
 b.parentNode.scrollTop=b.offsetTop-b.parentNode.firstElementChild.offsetTop
 map.setView(point(x),Math.max(map.getZoom(),15));L.popup({autoPan:true}).setLatLng(point(x)).setContent('<b>'+client(x)+'</b><br>'+esc(c.a)+'<br>'+(x.done?methods[x.m]:x.arr?'ถึงแล้ว':'รอส่ง')+' · '+(x.done?x.q:c.q)+' ลูก · ฿'+money(amount(x))+'<br>'+esc(c.note)+' '+esc(x.memo)+'<br>'+B('แก้ไขร้าน','editShop('+x.k+')','flat')+(x.done?B('ดูยอด','record('+idx(x)+')','flat'):'')).openOn(map)
 if(innerWidth<=850)$('#geo').scrollIntoView({block:'center',behavior:'smooth'})
}
function editShop(k){let old=page;page=3;edit(k);page=old}
function stopGPS(){lastPos=null;if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;gpsActive=false;gpsMsg='ยังไม่เปิดตำแหน่ง'}
function startGPS(){
 if(watch!==null||role!=='driver'||!pending(tasks(0)).length)return
 if(!navigator.geolocation){gpsMsg='เครื่องนี้ไม่รองรับตำแหน่ง';return}
 gpsMsg='กำลังขอตำแหน่ง'
 watch=navigator.geolocation.watchPosition(p=>{if(role!=='driver'||watch===null)return;if(!gpsActive){gpsActive=true;tripClock()}
 lastPos=[p.coords.latitude,p.coords.longitude];keepPoint();locateTruck()
 },e=>{stopGPS();gpsMsg=e.code===1?'ไม่ได้อนุญาต GPS · แตะเพื่อลองใหม่':'รับตำแหน่งไม่ได้ · แตะเพื่อลองใหม่';tripClock()},{enableHighAccuracy:true,maximumAge:12000,timeout:30000})
}
function locateTruck(){let pos=lastPos;if(pos&&map&&$('#mini')){if(truckPin)truckPin.setLatLng(pos);else truckPin=L.circleMarker(pos,{radius:8,color:'white',fillColor:'#1676db',fillOpacity:1}).addTo(map).bindTooltip('ตำแหน่งของคุณ');map.fitBounds([pos,point(tasks(0)[selected])],{paddingTopLeft:[62,24],paddingBottomRight:[24,31],maxZoom:16})}
}
function gpsToggle(){if(watch!==null){if(!confirm('หยุดอ่านตำแหน่งในรอบนี้?'))return;stopGPS();gpsMsg='แตะเพื่อเปิด GPS'}else startGPS();tripClock()}
function useMap(){if(!$('#mini'))return;let x=tasks(0)[selected];truckPin=null;map=L.map('mini',{scrollWheelZoom:false,zoomAnimation:false,fadeAnimation:false}).setView(point(x),16);tiles(map);L.marker(point(x),{icon:L.divIcon({className:'pt',iconSize:[29,29],html:String(selected+1)})}).addTo(map);locateTruck()}
function browse(i){if(i<0||i>=tasks(0).length)return;selected=i;render();scrollTo(0,0)}
const draft=x=>drafts[x.k]??={q:+shop(x).q||1,t:0,m:null,memo:''}
function arriveHere(){
 let a=tasks(0),x=a[selected];if(!x||x.done||role!=='driver')return
 let prev=a.find(z=>z.arr&&!z.done&&z!==x)
 if(prev&&!confirm('ยังไม่ได้จบงานที่ '+shop(prev).n+' ต้องการย้ายจุดส่งมาร้านนี้หรือไม่?'))return
 if(prev)prev.arr=false
 x.arr=true;save();scrollTo(0,0)
}
function modify(delta){let d=draft(tasks(0)[selected]);d.q=Math.max(1,Math.min(99999,d.q+delta));$('#q').textContent=d.q+' ลูก';$('#total').textContent='฿'+money(d.q*price);$('#less').disabled=d.q===1;$('#slide').value=0}
function payBy(i){draft(tasks(0)[selected]).m=i;document.querySelectorAll('.pay button').forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j))});$('#slide').disabled=false;$('#slide').value=0;$('#prompt').textContent='เลื่อนเพื่อจบงาน'}
function finish(slider){
 let a=tasks(0),x=a[selected];if(+slider.value<96){slider.value=0;return}
 if(role!=='driver'||!x||x.done||!x.arr||slider!==$('#slide'))return
 let d=draft(x);if(d.m===null||!Number.isInteger(d.q)||d.q<1)return
 slider.disabled=true
 Object.assign(x,d,{done:true,at:time(),b:d.q*price,arr:false})
 let next=a.findIndex((z,j)=>j>selected&&!z.done);selected=next>=0?next:a.findIndex(z=>!z.done)
 if(selected<0){selected=a.length;db.closed[day+'_0']=true;stopGPS()}
 save('ส่งสำเร็จ · '+shop(x).n);scrollTo(0,0)
}
function checkout(x){
 let d=draft(x)
 return `<div class="quote"><div class="between"><span>ประจำ ${shop(x).q} ลูก</span><span>ลูกละ 45 บาท</span></div>
 <div class="row count"><button id="less" aria-label="ลดหนึ่งลูก" onclick="modify(-1)" ${d.q===1?'disabled':''}>−</button><b id="q">${d.q} ลูก</b><button aria-label="เพิ่มหนึ่งลูก" class="primary" onclick="modify(1)">+</button></div>
 <div class="between">ยอดร้านนี้<strong id="total">฿${money(d.q*price)}</strong></div></div>
 <b>รับเงินแบบไหน?</b><div class="pay">${['เงินสด','โอน','ค้างไว้'].map((m,i)=>B(m,'payBy('+i+')',d.m===i?'chosen':'',['banknote','smartphone','clock'][i])).join('')}</div>
 <details ${d.memo||d.t?'open':''}><summary>ประเภทน้ำแข็งและหมายเหตุ</summary>${sel('ประเภทน้ำแข็ง','t',types,d.t,'draft(tasks(0)[selected]).t=+this.value')}<label>แจ้งผู้ดูแล<input maxlength="240" value="${esc(d.memo)}" placeholder="เช่น นัดเก็บเงินพรุ่งนี้" oninput="draft(tasks(0)[selected]).memo=this.value"></label></details>
 <div class="slider" style="margin-top:14px"><span id="prompt">${d.m===null?'เลือกวิธีรับเงินก่อน':'เลื่อนเพื่อจบงาน'}</span><input aria-label="เลื่อนเพื่อจบงาน" type=range min=0 max=100 value=0 id=slide ${d.m===null?'disabled':''} onchange="finish(this)" onpointercancel="this.value=0"></div>`
}
style.textContent+=`
.driver{background:#edf3fb}
.driver main{max-width:560px}
.driver header{height:62px;border-radius:0 0 18px 18px;padding:0 18px}
.driver header button{color:#476083}
.driver section{padding:12px 14px calc(20px + env(safe-area-inset-bottom))}
.driver .trip{background:radial-gradient(ellipse at right top,#2452a2,transparent 76%),#142959;box-shadow:0 5px 14px #16408e1c;padding:15px 17px 12px;border-radius:19px}
.tripTitle,.timeLine,.shopTitle,.orderPanel,.orderPanel label{display:flex;align-items:center;gap:8px}
.tripTitle{font-weight:600;font-size:17px}.tripTitle .tag{background:#ffffff21;color:white;font-size:12px;margin:0}.tripTitle span:last-child{margin-left:auto;color:#dceaff;font-size:15px}.tripTitle strong{font:700 23px Arial;color:white}
.driver .trip .progress{height:8px;border-radius:10px;background:#ffffff30;margin:11px 0 8px}
.driver .trip .progress div{background:linear-gradient(90deg,#32c9f5,#7cede0)}
.timeLine{font-size:14px;color:#d6e7ff;flex-wrap:wrap;gap:3px 10px}
.timeLine b{font-weight:600;color:white;display:flex;gap:5px;align-items:center}
.timeLine svg{width:15px;height:15px}
.driver #gps{font:inherit;border:0;background:none;padding:0;color:#cceaff;min-height:30px;white-space:normal}
.driver #gps.live{color:#8bf0de;width:28px;margin-left:auto}
.driver #gps.live svg{width:19px;height:19px}
.driver .store{border-radius:20px;box-shadow:0 4px 18px #16346609;padding:17px;border:1px solid #dce7f5}
.shopTitle{justify-content:space-between;margin:10px 0 5px;align-items:center}
.shopTitle h2{margin:0;font-size:clamp(20px,5.8vw,25px);line-height:1.35;letter-spacing:-.25px}
.shopTitle a{background:#e8f3ff;color:#075fbe;border:1px solid #cbe3ff;padding:8px 12px;font-size:15px;border-radius:13px;flex:none}
.driver .mini,.driver .store iframe{height:clamp(130px,22svh,225px);margin:13px 0;border-radius:15px;background:#e0ebf6}
.driver .orderPanel{padding:15px 0;background:linear-gradient(115deg,#e8f4ff,#eff8ff);border:1px solid #d2e7ff;border-radius:16px;gap:0}
.orderPanel>div{flex:1;text-align:center;min-width:0}.orderPanel>div+div{border-left:1px solid #bbd8f2}
.orderPanel label{font-size:14px;justify-content:center;color:#36567e;margin:0 0 4px;font-weight:600;gap:5px}
.orderPanel label svg{width:17px;height:17px;color:#176cc8}
.orderPanel strong{font:700 clamp(32px,9vw,42px)/1.1 Arial;letter-spacing:-1px;color:#142959}.orderPanel span{font-size:17px;margin-left:5px;font-weight:600}.orderPanel>div+div *:is(strong,span){color:#0762c1}
.driver .store .wide{border-radius:15px;background:linear-gradient(98deg,#175ac2,#167cdf);min-height:57px;font-size:19px;gap:10px}
.driver footer button{min-height:50px;border-radius:14px;color:#1d4278;border-color:#d3e1f3;gap:8px}
.driver .quote #q,.driver .quote #total{font-size:29px}
.driver .store details summary{padding:7px 0}
@media(max-width:370px){.driver section{padding:10px}.driver .store{padding:13px}.driver .trip{padding:12px}.timeLine{font-size:12px;gap:4px}.shopTitle a{padding:7px 9px}.orderPanel strong{font-size:29px}.driver footer button{font-size:14px;padding:7px}.driver .tripTitle{font-size:15px}}
@media(max-height:740px){.driver .mini,.driver .store iframe{height:126px;margin:9px 0}.driver .orderPanel{padding:10px 0}.driver .store{padding:13px}.driver .trip{padding:11px 14px}.driver .store .wide{min-height:50px}}
`
function tripClock(){
 let g=$('#gps');if(!g)return
 g.className=gpsActive?'live':''
 g.title=gpsActive?'กำลังเก็บพิกัดล่าสุด · แตะเพื่อหยุด':gpsMsg
 g.setAttribute('aria-label',g.title)
 if(gpsActive){g.innerHTML=I('locate-fixed');icons()}else g.textContent=gpsMsg
}
function directionIcon(back=false){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate('+(back?180:0)+'deg)"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'}
function mobile(){
 let a=tasks(0),x=a[selected],c=x&&shop(x),n=done(a).length
 let top=`<main><header>${logo}${B('ออกจากระบบ','logout()','flat','log-out')}</header><section>
 <div class="trip"><div class="tripTitle">งานวันนี้ ${tag('ทดลอง','blue')}<span><strong>${n}</strong> / ${a.length} ร้าน</span></div>
 <div class="progress"><div style="width:${100*n/(a.length||1)}%"></div></div>
 ${n<a.length?'<div class="timeLine"><b>'+I('clock')+'เริ่ม '+esc(db.starts[day])+' น.</b><span>เปิดหน้าจอไว้ระหว่างงาน</span><button id="gps" onclick="gpsToggle()"></button></div>':''}</div>`
 if(!x)return top+'<div class="box pad"><h2>'+(a.length?'ส่งครบทุกร้านแล้ว':'ยังไม่มีงานวันนี้')+'</h2>'+(a.length?B(directionIcon(true)+' ร้านก่อนหน้า','browse('+(a.length-1)+')','wide'):'')+'</div></section></main>'
 let photo=c.embed?'<iframe title="ภาพจาก Google Maps" loading="lazy" allowfullscreen src="'+esc(c.embed)+'"></iframe>':'<div id="mini" class="mini"></div>'
 let order=`<div class="orderPanel"><div><label>${I('package')}จำนวนประจำ</label><strong>${Number(c.q)}</strong><span>ลูก</span></div><div><label>${I('wallet')}ยอดร้านนี้</label><strong>${money(c.q*price)}</strong><span>บาท</span></div></div>`
 return top+`<div class="box store"><div class="between"><span class="step">ร้านที่ ${selected+1} จาก ${a.length}</span>${tag(x.done?'ส่งแล้ว':x.arr?'2 · ส่งและรับเงิน':'1 · เดินทาง',x.done?'':'blue')}</div>
 <div class="shopTitle"><h2>${client(x)}</h2>${linkMap(x)}</div><small>${esc(c.a)}${c.sample?' · พิกัดจำลอง':''}</small>${c.note?'<div class="note">'+esc(c.note)+'</div>':''}
 ${x.done?'<p class="tip">ส่งแล้ว '+x.q+' ลูก · '+x.at+' น.</p>':x.arr?checkout(x):photo+order+B('ถึงร้านแล้ว','arriveHere()','wide primary','map-pin')}
 </div><footer><button onclick="browse(${selected-1})" ${selected===0?'disabled':''}>${directionIcon(true)}ร้านก่อนหน้า</button><button onclick="browse(${selected+1})" ${selected===a.length-1?'disabled':''}>ร้านถัดไป${directionIcon()}</button></footer>${x!==current(a)&&current(a)?B('กลับไปยังงานปัจจุบัน','browse('+a.indexOf(current(a))+')','wide flat'):''}</section></main>`
}
login()
