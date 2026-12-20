/* Shows each store card's location and price range (from the card's filter classes and this page's filter labels) in the card bottom. */
(function(){
  var aside=document.querySelector('.category-filters');if(!aside)return;
  var loc={},price={};
  aside.querySelectorAll('[data-filter-group]').forEach(function(g){
    var isLoc=g.getAttribute('data-filter-group')==='color';
    g.querySelectorAll('[data-filter]').forEach(function(b){
      var f=b.getAttribute('data-filter');if(!f||f.charAt(0)!=='.')return;
      (isLoc?loc:price)[f.slice(1)]=b.textContent.trim();
    });
  });
  function band(t){var n=(t.match(/[\d.]+/g)||[]).map(Number),c=(t.match(/[$€£]/)||['$'])[0];
    if(!n.length)return null;
    if(/below|under/i.test(t))return[0,n[0],c];if(/above|over/i.test(t))return[n[0],Infinity,c];return[n[0],n[1]||n[0],c];}
  function item(label,value){var d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');b.textContent=label;s.textContent=value;d.appendChild(b);d.appendChild(s);return d;}
  document.querySelectorAll('.card-wrapper').forEach(function(card){
    var bottom=card.querySelector('.card-bottom');if(!bottom||bottom.querySelector('.sh-meta'))return;
    var L=[],P=[];
    card.className.split(/\s+/).forEach(function(c){if(loc[c]&&L.indexOf(loc[c])<0)L.push(loc[c]);if(price[c]){var x=band(price[c]);if(x)P.push(x);}});
    var meta=document.createElement('div');meta.className='sh-meta';
    if(L.length)meta.appendChild(item('Location',L.join(' / ')));
    if(P.length){var lo=Math.min.apply(0,P.map(function(p){return p[0]})),hi=Math.max.apply(0,P.map(function(p){return p[1]})),c=P[0][2];
      meta.appendChild(item('Price range',(lo===0&&hi===Infinity)?'All price ranges':lo===0?'Under '+c+hi:hi===Infinity?c+lo+'+':c+lo+'–'+c+hi));}
    if(meta.children.length){bottom.insertBefore(meta,bottom.firstChild);bottom.classList.add('has-meta');}
  });
})();
