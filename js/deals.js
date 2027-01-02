(function(){"use strict";
var $=function(s,r){return(r||document).querySelector(s)},A=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var two=function(n){return(n<10?"0":"")+n},iso=function(d){return d.getFullYear()+"-"+two(d.getMonth()+1)+"-"+two(d.getDate())},now=new Date(),today=iso(now);
var days=function(d){var p=d.split("-");return Math.round((new Date(+p[0],p[1]-1,+p[2])-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5)};
var rows=A("#dl-list .dl"),none=A("#dl-none .dl");

/* 1. deals past their end date disappear; the next offer moves up */
A("[data-ends]").forEach(function(o){
  var n=days(o.getAttribute("data-ends"));
  if(n<0){o.parentNode.removeChild(o);return}
  var e=$(".dl-end",o);
  if(e&&n<=14){if(e.tagName==="P")e.textContent=n===0?"Last day":n===1?"Ends tomorrow":"Ends in "+n+" days";else{e.textContent=n===0?"today":n===1?"tomorrow":"in "+n+" days";e.classList.add("dl-soon")}}
});
A("[data-starts]").forEach(function(o){if(days(o.getAttribute("data-starts"))>0)o.parentNode.removeChild(o)});
var ad=$(".dl-ad");if(ad&&!$(".dl",ad))ad.hidden=true;
var pk=$(".dl-picks");if(pk&&!$("li",pk))$("#dl-worth").hidden=true;
rows=rows.filter(function(r){
  var lead=$(".dl-lead",r),also=$(".dl-also",r),d=$(".dl-fold",r),btn=$(".dl-more",r),g=$(".dl-go",r);
  if(lead&&!$(".dl-o",lead)){
    /* the main deal is over: move up the next one and point the button to the store */
    var next=also&&$(".dl-o",also);
    if(next)lead.appendChild(next);
    if(g.getAttribute("data-home"))g.href=g.getAttribute("data-home");
    g.textContent=(next&&next.hasAttribute("data-news")?"Sign up at ":"Shop at ")+(g.getAttribute("data-site")||"the store")}
  if(also&&!$(".dl-o",also)){also.parentNode.removeChild(also);$(".dl-kick",lead).textContent="Current deal"}
  if(btn)btn.addEventListener("click",function(){var o=d.hidden;d.hidden=!o;btn.setAttribute("aria-expanded",o?"true":"false")});
  if($(".dl-o",r)||$(".dl-n",r))return true;
  r.parentNode.removeChild(r);return false});
var total=$("#dl-total");if(total)total.textContent=rows.length;

/* 2. flags for the toggles */
function flags(r){var f={};A(".dl-o",r).forEach(function(o){if(o.hasAttribute("data-sitewide"))f.sitewide=1;if($(".dl-code",o))f.code=1;var e=o.getAttribute("data-ends");if(e&&days(e)<=14)f.soon=1});var v=$(".dl-pill",r);if(v)f[v.getAttribute("data-v")]=1;return f}
rows.forEach(function(r){r._f=flags(r)});

/* 3. new since the last visit (kept in this browser only) */
try{var K="sh-deals-visit",v=JSON.parse(localStorage.getItem(K)||"{}"),t=+now;
  if(!v.last||t-v.last>216e5)v.prev=v.last||0;
  v.last=t;localStorage.setItem(K,JSON.stringify(v));
  if(v.prev){var since=iso(new Date(v.prev)),c=0;
    rows.forEach(function(r){if(A("[data-added]",r).some(function(o){return o.getAttribute("data-added")>since})){r._f.fresh=1;c++;
      var s=document.createElement("span");s.className="dl-new";s.textContent="New";$("h3",r).appendChild(s)}});
    if(c){var nb=$('[data-t="fresh"]');nb.textContent="New since last visit ("+c+")"}}
}catch(e){}

/* 4. filter box and toggles */
var q=$("#dl-q"),on={},btns=A(".dl-tog button"),count=$("#dl-count"),list=$("#dl-list"),nd=$("#dl-none"),empty=$("#dl-empty"),extra=A("[data-rest]"),rail=$(".dl-rail");
btns.forEach(function(b){var k=b.getAttribute("data-t");b.hidden=!rows.some(function(r){return r._f[k]});
  b.addEventListener("click",function(){on[k]=!on[k];b.setAttribute("aria-pressed",on[k]?"true":"false");run()})});
$(".dl-tog").hidden=btns.every(function(b){return b.hidden});
var norm=function(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/&/g," and ").replace(/['\u2019.]/g,"").replace(/[^a-z0-9]+/g," ").trim()};
function hit(r,w){var n=r.getAttribute("data-n");
  return w.every(function(k){return k.length<3?(" "+n).indexOf(" "+k)>-1:n.indexOf(k)>-1})}
function run(){
  var s=norm(q.value),w=s?s.split(" ").filter(function(k,i,a){return k!=="and"||a.length===1}):[],ks=Object.keys(on).filter(function(k){return on[k]}),gr=["great","usual","below"],gk=ks.filter(function(k){return gr.indexOf(k)>-1}),act=w.length||ks.length,n=0,m=0,nn=s.replace(/ /g,"");
  rows.forEach(function(r){var ok=(!w.length||hit(r,w)||(nn.length>2&&r.getAttribute("data-n").replace(/ /g,"").indexOf(nn)>-1))&&ks.every(function(k){return gr.indexOf(k)>-1||r._f[k]})&&(!gk.length||gk.some(function(k){return r._f[k]}));r.hidden=!ok;if(ok)n++});
  none.forEach(function(r){var nm=r.getAttribute("data-n"),ok=!ks.length&&nn.length>1&&(w.every(function(k){return k.length<3?(" "+nm).indexOf(" "+k)>-1:nm.indexOf(k)>-1})||nm.replace(/ /g,"").indexOf(nn)>-1);r.hidden=!ok;if(ok)m++});
  nd.hidden=!m;list.hidden=!n;empty.hidden=!act||!!(n+m);
  extra.forEach(function(e){e.style.display=act?"none":""});
  count.hidden=!act;count.textContent=act?(n===1?"1 store":n+" stores")+" with deals"+(m?", "+m+" without":""):"";
  see()}
q.addEventListener("input",function(){run();
  var m=$(".dl-main"),y=m.getBoundingClientRect().top+scrollY-(innerWidth>750?92:330);if(scrollY>y)scrollTo({top:Math.max(0,y),behavior:"instant"})});
q.addEventListener("keydown",function(e){if(e.key==="Escape"){q.value="";run()}else if(e.key==="Enter"){e.preventDefault();q.blur()}});

/* 5. copy a code with one tap */
document.addEventListener("click",function(e){var b=e.target.closest(".dl-code");if(!b)return;e.preventDefault();
  var c=b.getAttribute("data-c"),lab=$("span",b),done=function(ok){if(!ok)return;lab.textContent="Copied";b.classList.add("ok");clearTimeout(b._t);b._t=setTimeout(function(){lab.textContent="Copy";b.classList.remove("ok")},1500)};
  function old(){var i=document.createElement("textarea");i.value=c;i.style.cssText="position:fixed;opacity:0";document.body.appendChild(i);i.select();var ok=false;try{ok=document.execCommand("copy")}catch(x){}i.remove();done(ok)}
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(c).then(function(){done(true)},old);else old()});

/* 6. A to Z strip on phones */
function see(){if(!rail)return;var b=list.getBoundingClientRect();rail.classList.toggle("on",!q.value&&!Object.keys(on).some(function(k){return on[k]})&&b.top<innerHeight*.45&&b.bottom>innerHeight*.5)}
if(rail){A("a",rail).forEach(function(a){if(!rows.some(function(r){return r.getAttribute("data-l")===a.textContent}))a.remove()});
  var go=function(l){var r=rows.filter(function(x){return x.getAttribute("data-l")===l})[0];if(r)r.scrollIntoView({behavior:"instant",block:"start"})},last="";
  rail.addEventListener("click",function(e){if(e.target.tagName==="A"){e.preventDefault();go(e.target.textContent)}});
  rail.addEventListener("touchmove",function(e){var p=e.touches[0],el=document.elementFromPoint(innerWidth-8,p.clientY);if(el&&el.parentNode===rail&&el.textContent!==last){last=el.textContent;go(last)}e.preventDefault()},{passive:false});
  addEventListener("scroll",see,{passive:true});addEventListener("resize",see);}
if(q.value)run();see();
})();
