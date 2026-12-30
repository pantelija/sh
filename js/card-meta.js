/* Shows each store card's location and price range (from the card's filter classes and this page's filter labels) in the card bottom.
   Pages without a filter sidebar (no-fees) still get the location, from the COUNTRY list below. */
(function(){
  var aside=document.querySelector('.category-filters');
  /* Store country shown on the card (by company page slug). Filters still group by region (Europe, Asia...). */
  var COUNTRY={
    "zic-zac-leather":"Vietnam",
    "atelier-del-sur":"Spain",
    "1787-straps":"Iceland",
    "aaron-bespoke":"Canada",
    "abp-concept":"France",
    "accurate-form":"Japan",
    "af0210-strap":"Australia",
    "anchor-straps":"US",
    "archer-watch-straps":"US",
    "artem-straps":"Australia",
    "artisan-straps":"Australia",
    "atelier-romane":"France",
    "atelier-tamago":"Japan",
    "band-and-bezel":"Canada",
    "bark-and-jack":"UK",
    "barton-watch-bands":"US",
    "blushark-straps":"US",
    "br-bands":"US",
    "bulang-and-sons":"The Netherlands",
    "chas":"US",
    "chroonoo":"Germany",
    "clockwork-republic":"Singapore",
    "clockwork-synergy":"US",
    "cns-watch-bands":"Sweden",
    "colareb":"Italy",
    "condor-straps":"UK",
    "crafter-blue":"Hong Kong",
    "crown-and-buckle":"US",
    "daluca-straps":"US",
    "dangerous9straps":"Germany",
    "delugs":"Singapore",
    "divecore-straps":"US",
    "dstrap":"The Netherlands",
    "erikas-originals":"Spain",
    "es-handcrafted":"Australia",
    "esprit-nato":"France",
    "europelli":"US",
    "everest-bands":"US",
    "fin-watch-straps":"Finland",
    "forstner-bands":"US",
    "frogsquad-straps":"Australia",
    "gasgasbones":"UK",
    "genteel-handmade":"Romania",
    "glc-straps":"Italy",
    "gunny-straps-official":"Indonesia",
    "gxfusion":"UK",
    "has-no-bounds":"Hong Kong",
    "haveston":"UK",
    "hawkrigger":"UK",
    "helvetus":"Switzerland",
    "holbens":"US",
    "horus-straps":"US",
    "jacob-straps":"Spain",
    "jean-rousseau":"France",
    "keepiece":"US",
    "kimondo":"Hong Kong",
    "lic-leather":"Belgium",
    "luff-watch-strap":"Singapore",
    "lugs-straps":"Switzerland",
    "lynx-watch-straps":"Croatia",
    "milano-straps":"US",
    "mill-handmade":"Australia",
    "mks-nato-straps":"UK",
    "molequin":"France",
    "monstraps":"Singapore",
    "mushi-watch-straps":"US",
    "ndc-straps":"UK",
    "nick-mankey-designs":"US",
    "north-straps":"UK",
    "north-street-watch-straps":"US",
    "opto-watch-co":"UAE",
    "phenomenato-straps":"Hungary",
    "postale":"Finland",
    "quaint-collectible":"Hong Kong",
    "redux-straps":"US",
    "rem-straps":"Sweden",
    "ritche-watch-bands":"China",
    "roiberd":"Spain",
    "rover-haven-straps":"US",
    "rsm-watch-strap":"Singapore",
    "rubber-b":"Switzerland",
    "singular-straps":"Sweden",
    "smc-strap-mill-canada":"Canada",
    "soturi-design":"US",
    "spring-made":"US",
    "strapatelier":"Singapore",
    "strapcode":"Hong Kong",
    "straphabit":"US",
    "strapsco":"US",
    "substation":"US",
    "tempomat-straps":"Spain",
    "the-house-of-straps":"Singapore",
    "the-strap-tailor":"UK",
    "the-watch-steward":"US",
    "threaded-leather":"US",
    "timefactors":"UK",
    "torre-straps":"Italy",
    "toshi-straps":"UK",
    "two-stitch-straps":"Serbia",
    "uncle-straps":"US",
    "vanguard-straps":"UAE",
    "vario-straps":"Singapore",
    "veblenist":"US",
    "velle-alexander":"US",
    "watch-obsession":"UK",
    "watch-strap-heaven":"Slovakia",
    "watch-strap-style":"UK",
    "watch-straps-australia":"Australia",
    "watch-straps-canada":"Canada",
    "watchbandit":"Germany",
    "watches-of-espionage":"US",
    "watchgecko":"UK",
    "windup-watch-shop":"US",
    "wis-watch-straps":"US",
    "wolbrook":"France",
    "wotancraft":"Taiwan",
    "wristbuddys":"Sweden",
    "yellow-dog-watch-straps":"UK",
    "zealande":"France",
    "zulu-alpha-straps":"UK",
    "zuludiver":"UK"
  };
  var loc={},price={};
  if(aside)aside.querySelectorAll('[data-filter-group]').forEach(function(g){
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
    var a=card.querySelector('.card-title a'),slug=a?a.getAttribute('href').replace(/[#?].*$/,'').replace(/\.html$/,''):'';
    if(COUNTRY[slug])L=[COUNTRY[slug]];
    if(L.length)meta.appendChild(item('Location',L.join(' / ')));
    if(P.length){var lo=Math.min.apply(0,P.map(function(p){return p[0]})),hi=Math.max.apply(0,P.map(function(p){return p[1]})),c=P[0][2];
      meta.appendChild(item('Price range',(lo===0&&hi===Infinity)?'All price ranges':lo===0?'Under '+c+hi:hi===Infinity?c+lo+'+':c+lo+'–'+c+hi));}
    if(meta.children.length){bottom.insertBefore(meta,bottom.firstChild);bottom.classList.add('has-meta');}
  });
})();
