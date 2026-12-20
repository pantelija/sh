/* Company pages: "On this page" jump links - highlights the section being read */
(function(){var bar=document.querySelector('.company-jump-links');if(!bar)return;
var grp=bar.querySelector('.button-group'),links=[].slice.call(bar.querySelectorAll('a[href^="#"]'));
var targets=links.map(function(a){return document.querySelector(a.getAttribute('href'));});
var clicked=null,last=-1;
function lim(){var r=bar.getBoundingClientRect();return (getComputedStyle(bar).position==='sticky'&&r.top<=80?r.bottom:60)+40;}
function mark(cur){links.forEach(function(a,i){a.classList.toggle('is-checked',i===cur);});
if(cur!==last&&grp.scrollWidth>grp.clientWidth){var a=links[cur];grp.scrollTo({left:a.offsetLeft-grp.offsetLeft-20,behavior:'smooth'});}last=cur;}
function spy(){if(clicked!==null)return;var cur=0,L=lim();targets.forEach(function(t,i){if(t&&t.getBoundingClientRect().top<=L)cur=i;});
if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2)cur=links.length-1;mark(cur);}
links.forEach(function(a,i){a.addEventListener('click',function(){clicked=i;mark(i);setTimeout(function(){clicked=null;},800);});});
window.addEventListener('scroll',spy,{passive:true});spy();})();
