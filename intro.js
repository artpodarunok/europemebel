/* Геометрия двух экранов из Velmont.tsx. Для каждого оттенка
   используются исходные изображения из комплекта макета. */
window.VelmontIntro = (() => {
  const get = id => document.getElementById(id);
  const stage = get('stage'), section = get('intro'), frame = get('frame');
  const hero = get('hero'), chair = get('chair');
  const w1 = get('word1'), w2 = get('word2');
  const first = [get('welcome'),get('palette')], second = [get('company'),get('interior')];
  const media = matchMedia('(max-width:860px)'), reduce = matchMedia('(prefers-reduced-motion:reduce)');
  const design = {
    desktop: { hero:[381,270.7,568.8],from:[509.85,270,439.3],to:[489.4,214,507.2]},
    mobile: { hero:[66.4,100.9,239.9],from:[120.2,100.55,186.25],to:[73.3,80,243.5]}
  };
  let color=0, g, mobile, height, range, scheduled, previous=-1;
  const measure = document.createElement('canvas').getContext('2d');
  const request = () => { if (!scheduled) scheduled=requestAnimationFrame(tick) };

  function placeWord(node,baseline,W,padding,maxSize){
    measure.font='500 100px InterTight,Arial,sans-serif';
    const text=node.textContent,m=measure.measureText(text);
    const natural=m.actualBoundingBoxLeft+m.actualBoundingBoxRight-4*(text.length-1);
    const size=Math.min(maxSize,100*(W-2*padding)/natural);
    const left=(W-natural*size/100)/2+m.actualBoundingBoxLeft*size/100;
    Object.assign(node.style,{fontSize:size+'px',left:left+'px',top:baseline-.8637*size+'px'});
  }
  function layout(){
    const W=stage.clientWidth,H=height=stage.clientHeight;
    mobile=media.matches;
    g=mobile?design.mobile:design.desktop;

    range=section.offsetHeight-H;
    const pad=parseFloat(getComputedStyle(get('header')).paddingLeft);
    let s,off,sceneWidth=W;
    document.body.classList.remove('inline-facts');
    if(mobile && W>=560 && H<=540){
      sceneWidth=W*.52;
      s=Math.min(sceneWidth/390,(H-78)/360);
      off=(H+60-438*s)/2;
      placeWord(w1,off+134*s,sceneWidth,pad,110*s);
      placeWord(w2,off+116*s,sceneWidth,pad,81*s);
    }else if(mobile){
      const copyHeight=Math.max(first[0].offsetHeight,second[0].offsetHeight);
      const palHeight=first[1].offsetHeight;
      const available=H-60-copyHeight-palHeight-42;
      s=Math.max(.28,Math.min(W/390,(H*.49-60)/308,available/308));
      off=60-20*s;
      if (H<510) {s=Math.max(.25,Math.min(s,(H-60-copyHeight-16)/310));off=60-30*s}
      const top=Math.min(H-copyHeight-8,Math.round(off+369*s));
      stage.style.setProperty('--copy-top',top+'px');
      const companyTop=Math.min(H-second[0].offsetHeight-10,Math.round(off+411*s));
      stage.style.setProperty('--company-top',companyTop+'px');
      document.body.classList.add('inline-facts');
      if(companyTop+second[0].offsetHeight>H-10)document.body.classList.remove('inline-facts');
      stage.style.setProperty('--pal-top',(top+first[0].offsetHeight+14)+'px');
      placeWord(w1,off+134*s,W,pad,110*s);
      placeWord(w2,off+116*s,W,pad,81*s);
    }else{
      s=Math.min(W/1440,H/900);
      if(W/H<1.25)s=Math.min(W/1290,H/900);
      off=(H-900*s)/2-(W/H<1.25?H*.05:0);
      placeWord(w1,off+405*s,W,pad,418*s);
      placeWord(w2,off+315*s,W,pad,296*s);
    }
    Object.assign(frame.style,{left:(sceneWidth-s*(mobile?390:1440))/2+'px',top:off+'px',transform:'scale('+s+')'});
    function box(node,[x,y,w]){Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px'})}
    box(hero,g.hero);
    chair.style.width=g.to[2]+'px';
    previous=-1;request();
  }
  function fade(nodes,opacity,y){
    nodes.forEach(el=>{
      el.style.opacity=opacity;
      el.style.transform='translateY('+(reduce.matches?0:y)+'px)';
      if(el.inert!==(opacity<.45))el.inert=opacity<.45;
    });
  }
  function tick(){
    scheduled=null;
    const top=section.getBoundingClientRect().top;
    get('header').classList.toggle('solid',-top>range+height-parseFloat(getComputedStyle(get('header')).height)-2);
    // При остановке прокрутки всегда виден один из двух экранов целиком.
    const next=-top/range>(previous === 1 ? .37 : .43)?1:0;
    if(previous===next)return;
    previous=next;
    const [x,y,width]=next?g.to:g.from;
    hero.style.opacity=w1.style.opacity=1-next;
    chair.style.opacity=w2.style.opacity=next;
    chair.style.transform='translate('+x+'px,'+y+'px) scale('+width/g.to[2]+')';
    w1.style.transform='translateY('+(-.16*next)+'em)';
    w2.style.transform='translateY('+(.16*(1-next))+'em)';
    fade(first,1-next,-24*next);fade(second,next,28*(1-next));
  }
  function tint(id){
    color=id;
    for(const [image,name,ext] of [[hero,'hero','webp'],[chair.firstElementChild,'chair','webp'],...[...document.querySelectorAll('.room img')].map(img=>[img,'room','jpg'])]){
      const src='assets/intro/'+name+'-'+id+'.'+ext;
      if(image.getAttribute('src')===src)continue;
      const next=new Image();next.onload=()=>{
        if(id!==color)return;
        image.src=src;
        if(!reduce.matches)image.animate([{filter:'brightness(1.07)'},{filter:'brightness(1)'}],{duration:350});
      };
      next.src=src;
    }

  }
  function init(){
    layout();document.fonts.ready.then(layout);
    addEventListener('resize',layout);addEventListener('scroll',request,{passive:true});
    reduce.addEventListener('change',layout);
    new ResizeObserver(layout).observe(first[0]);
  }
  return {init,layout,tint,aboutTop:()=>section.offsetTop+range};
})();
