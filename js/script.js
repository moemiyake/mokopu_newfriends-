const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* plush SVG (fluffy via displacement filter) */
const IMG={blue:"images/mocopu-blue.webp",beige:"images/mocopu-beige.webp"};
const plush=(k,h)=>`<div class="pw" data-say="${h}"><div class="bub"></div><img class="pl" src="${IMG[k]}" alt="もこぷー" draggable="false"></div>`;
const duo=()=>plush("blue","fuwa〜")+plush("beige","Hy!");
$("#heroDuo").innerHTML=duo();$("#playDuo").innerHTML=duo();
$("#ttl").innerHTML=[..."Mocopu"].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join("");
$("#mq").innerHTML=Array(8).fill("Secret Amusement park <span class=\"ms\">✦</span> New friends! <span class=\"ms\">✦</span> Mocopu <span class=\"ms\">✦</span> ").join("");

/* touch play */
let n=0;const says2=["fuwa〜","moko!","ぎゅっ♡","mofu!","♪"];
const says=["fuwa〜","Hy!","もこっ","ふわ〜","ぎゅっ♡"],cols=["#b9d3ee","#e6cdae","#fbefa6","#f3b6a8"];
function puff(x,y,k=9){for(let i=0;i<k;i++){const d=document.createElement("div");d.className="pf";d.style.cssText=`left:${x}px;top:${y}px;background:${cols[i%4]}`;document.body.append(d);const a=Math.random()*6.28,r=40+Math.random()*70;d.animate([{transform:"scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-30}px) scale(.2)`,opacity:0}],{duration:900,easing:"ease-out"}).onfinish=()=>d.remove()}}
document.addEventListener("click",e=>{const p=e.target.closest(".pw");if(!p)return;
  p.classList.remove("sq");void p.offsetWidth;p.classList.add("sq");
  const L=p.closest("#play")?says2:says;p.querySelector(".bub").textContent=L[Math.random()*L.length|0];
  puff(e.clientX,e.clientY);
  if(p.closest("#play")){n=Math.min(n+1,10);$("#mt").style.width=n*10+"%";
    $("#rew").innerHTML=n<10?`なでた回数：${n} / 10`:"🎉 ふわふわ度MAX！ 申し込み時に「シークレットステッカー」特典がつきます";
    if(n==10){const r=$("#play").getBoundingClientRect();puff(innerWidth/2,r.top+r.height/2,30);unlock()}}
});
/* scroll */
const mq=$("#mq"),bar=$("#bar");
function onS(){const y=scrollY;document.documentElement.style.setProperty("--sy",y);
  bar.style.width=y/(document.body.scrollHeight-innerHeight)*100+"%";
  mq.style.transform=`translateX(${-y*.35%900}px)`;
  $$("#heroDuo .pw").forEach((p,i)=>p.style.transform=`translateY(${y*(i?-.12:-.2)}px) rotate(${y*(i?.02:-.02)}deg)`)}
addEventListener("scroll",onS,{passive:true});onS();
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
$$(".rv").forEach((el,i)=>{el.style.transitionDelay=(i%3)*.1+"s";io.observe(el)});
/* hero tilt */
addEventListener("pointermove",e=>{const x=(e.clientX/innerWidth-.5)*10;$$("#heroDuo .pl").forEach((p,i)=>p.style.transform=`rotate(${x*(i?-1:1)}deg)`)});

/* form */
const D=[["11/21","土",4],["11/22","日",12],["11/23","月・祝",0]],T=["10:00","12:30","15:00","17:00"];
$("#dates").innerHTML=D.map((d,i)=>`<label class="chip"><input type="radio" name="dt" value="${d[0]}(${d[1]})" ${d[2]?"":"disabled"}><span>${d[0]}(${d[1]})<small>${d[2]?"残り"+d[2]+"枠":"満員"}</small></span></label>`).join("");
$("#slots").innerHTML=T.map(t=>`<label class="chip"><input type="radio" name="sl" value="${t}"><span>${t}〜</span></label>`).join("");
const P={a:2200,c:1200,i:0},N={a:1,c:0,i:0},yen=v=>"¥"+v.toLocaleString();
const total=()=>N.a*P.a+N.c*P.c;
$$(".st button").forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=N[k]+ +b.dataset.d;if(v<0||N.a+N.c+N.i+ +b.dataset.d>8&&+b.dataset.d>0)return;N[k]=v;$("#v"+k).textContent=v;$("#tot").textContent=yen(total())});
let bonus=false;const unlock=()=>bonus=true;
const val=n=>$(`input[name=${n}]:checked`)?.value;
const step=k=>{["s1","s2","s3"].forEach((s,i)=>{$("#"+s).classList.toggle("hid",i+1!=k);$("#p"+(i+1)).classList.toggle("on",i+1<=k)});$("#entry").scrollIntoView()};
$("#toConf").onclick=()=>{let ok=true;const nm=$("#nm").value.trim(),em=$("#em").value.trim();
  $("#e-nm").textContent=nm?"":(ok=false,"お名前を入力してください");
  $("#e-em").textContent=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)?"":(ok=false,"正しいメールアドレスを入力してください");
  let g="";if(!val("dt"))g="日にちを選んでください";else if(!val("sl"))g="時間枠を選んでください";else if(N.a<1)g="おとなは1名以上必要です";
  $("#e-g").textContent=g;if(g)ok=false;if(!ok)return;
  const r=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`;
  $("#sum").innerHTML=r("日時",val("dt")+" "+val("sl")+"〜")+r("人数",`おとな${N.a} / こども${N.c} / 3歳以下${N.i}`)+r("お迎えの子",val("col"))+r("お名前",nm.replace(/</g,"&lt;"))+r("メール",em.replace(/</g,"&lt;"))+(bonus?r("特典","シークレットステッカー 🎁"):"")+`<div class="tot"><span>合計</span><b>${yen(total())}</b></div>`;
  step(2)};
$("#back").onclick=()=>step(1);
$("#go").onclick=()=>{$("#tn").textContent="MCP-"+Math.random().toString(36).slice(2,8).toUpperCase();
  $("#tsum").textContent=val("dt")+" "+val("sl")+"〜 ／ "+(N.a+N.c+N.i)+"名 ／ "+yen(total());
  $("#qr").innerHTML=Array.from({length:121},()=>`<i class="${Math.random()<.45?"o":""}"></i>`).join("");
  step(3);const r=$("#s3").getBoundingClientRect();puff(innerWidth/2,innerHeight/3,36)};
