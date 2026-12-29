const tabs = [...document.querySelectorAll(".date-tabs button")];
const matchesEl = document.getElementById("matches");
const statusEl = document.getElementById("status");
const competitionEl = document.getElementById("competition");
let offset = 0;
const codes = {PL:"PL",PD:"PD",SA:"SA",BL1:"BL1",FL1:"FL1",CL:"CL",EL:"EL",BSA:"BSA"};

function dateForOffset(n){
  const d = new Date(); d.setDate(d.getDate()+n);
  const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,"0"),day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function localDateLabel(n){
  const d=new Date();d.setDate(d.getDate()+n);
  return new Intl.DateTimeFormat("fa-IR",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(d);
}
function localTime(iso){
  if(!iso)return "زمان نامشخص";
  return new Intl.DateTimeFormat("fa-IR",{hour:"2-digit",minute:"2-digit"}).format(new Date(iso));
}
function statusText(m){
  if(m.status==="FINISHED")return "پایان‌یافته";
  if(m.status==="IN_PLAY"||m.status==="PAUSED"||m.status==="LIVE")return "زنده";
  if(m.status==="POSTPONED")return "به تعویق افتاده";
  if(m.status==="CANCELLED")return "لغو شده";
  return localTime(m.utcDate);
}
function render(data){
  const all=data.matches||[];
  const selected=competitionEl.value;
  const list=selected==="all"?all:all.filter(m=>m.competition?.code===selected);
  matchesEl.innerHTML="";
  if(!list.length){
    matchesEl.innerHTML='<div class="empty">برای این روز مسابقه‌ای در رقابت انتخاب‌شده از منبع داده دریافت نشد.</div>';
    return;
  }
  for(const m of list){
    const home=m.score?.fullTime?.home,away=m.score?.fullTime?.away;
    const live=m.status==="IN_PLAY"||m.status==="PAUSED"||m.status==="LIVE";
    const score=(home!==null&&home!==undefined&&away!==null&&away!==undefined)?`${home} - ${away}`:"—";
    const card=document.createElement("article");card.className="match";
    card.innerHTML=`<div class="team home"><div class="comp">${m.competition?.name||"فوتبال"}</div>${m.homeTeam?.shortName||m.homeTeam?.name||"میزبان"}</div><div class="score">${score}<small>${statusText(m)}</small></div><div class="team away">${m.awayTeam?.shortName||m.awayTeam?.name||"میهمان"}</div>`;
    matchesEl.appendChild(card);
  }
}
async function load(){
  statusEl.textContent="در حال دریافت اطلاعات از منبع مسابقات…";
  matchesEl.innerHTML="";
  document.getElementById("todayLabel").textContent=localDateLabel(offset);
  try{
    const response=await fetch(`/api/matches?date=${dateForOffset(offset)}`);
    const data=await response.json();
    if(!response.ok)throw new Error(data.message||data.error||"خطا در دریافت اطلاعات");
    render(data);
    statusEl.textContent=`${(data.matches||[]).length} مسابقه دریافت شد · آخرین دریافت: ${new Date().toLocaleTimeString("fa-IR")}`;
  }catch(e){
    statusEl.textContent="اطلاعات زنده هنوز متصل نیست.";
    matchesEl.innerHTML=`<div class="empty">${e.message}<br>برای فعال‌سازی، توکن سرویس فوتبال را در فایل .env وارد کنید. هیچ نتیجه ساختگی نمایش داده نمی‌شود.</div>`;
  }
}
tabs.forEach(b=>b.addEventListener("click",()=>{
  tabs.forEach(x=>x.classList.remove("active"));b.classList.add("active");
  offset=Number(b.dataset.offset);load();
}));
document.getElementById("refresh").addEventListener("click",load);
competitionEl.addEventListener("change",async()=>{
  // Reload keeps the selected competition filter applied.
  await load();
});
load();
setInterval(load,60000);
