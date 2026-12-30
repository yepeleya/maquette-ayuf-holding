// Animations de la maquette AYUF : GSAP (ScrollTrigger, SplitText, DrawSVG) et Lenis, sans 3D.
(() => {
  const rideau=document.getElementById('ouverture');
  if(!window.gsap||!window.ScrollTrigger||!window.SplitText||!window.DrawSVGPlugin||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){rideau?.remove();return}
  gsap.registerPlugin(ScrollTrigger,SplitText,DrawSVGPlugin);
  document.documentElement.classList.add('ayuf-anime');
  const souris=matchMedia('(hover:hover) and (pointer:fine)').matches,large=()=>innerWidth>900;
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const css=document.createElement('style');
  css.textContent=`
    html.ayuf-anime{scroll-behavior:auto}
    html.lenis,html.lenis body{height:auto}.lenis.lenis-stopped{overflow:clip}
    .ayuf-anime main,.ayuf-anime footer{overflow-x:clip}
    .ayuf-anime .page.active,.ayuf-anime .page.active .section-head,.ayuf-anime .page.active .feature,.ayuf-anime .page.active .form-card,.ayuf-anime .real-gallery a.gallery-in{animation:none}
    .mot-mask{padding:.2em .06em .22em;margin:-.2em -.06em -.22em}
    .feature-photo,.ap-portrait,.detail-image{overflow:hidden}
    .ayuf-anime .case img{transition:opacity .4s}
    .ayuf-vol{position:fixed;z-index:80;object-fit:contain;background:#fff;border-radius:10px;box-shadow:0 14px 34px rgba(7,34,54,.28);pointer-events:none}
    .ayuf-progression{position:fixed;inset:0 0 auto;height:4px;z-index:90;background:linear-gradient(90deg,#e9a34d,#f60b22);transform:scaleX(0);transform-origin:left;pointer-events:none}
    .ayuf-curseur{position:fixed;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;z-index:85;display:grid;place-items:center;background:#e9a34d;color:#0a2373;font-weight:800;font-size:15px;pointer-events:none;opacity:0}
    .ayuf-bande{overflow:hidden;background:#e9a34d;color:#0a2373;padding:20px 0;position:relative;z-index:2}
    .ayuf-bande div{display:flex;width:max-content;white-space:nowrap;font:800 clamp(30px,5.4vw,74px)/1.1 Prelo,Arial,sans-serif;letter-spacing:-.03em;will-change:transform}
    .ayuf-bande span{padding-right:.42em}.ayuf-bande span:nth-child(even){color:transparent;-webkit-text-stroke:2px #0a2373}
    .ayuf-descendre{position:absolute;z-index:4;right:max(24px,calc((100vw - 1190px)/2));bottom:34px;width:58px;height:58px;border-radius:50%;border:2px solid #fff9;background:#0a237355;color:#fff;font-size:22px;cursor:pointer;display:grid;place-items:center}
    /* Scène des événements : chaque photo balaie la précédente */
    .ayuf-anime .immersion-slide{transition:opacity 0s linear .95s}
    .ayuf-anime .immersion-slide.active{transition:none;animation:ayufBalayage .95s cubic-bezier(.76,0,.24,1) both}
    @keyframes ayufBalayage{from{clip-path:polygon(100% 0,100% 0,118% 100%,118% 100%)}to{clip-path:polygon(-18% 0,100% 0,118% 100%,0 100%)}}
    .ayuf-anime .immersion-slide.active img{animation:ayufZoom 6s cubic-bezier(.16,.8,.3,1) both}
    @keyframes ayufZoom{from{transform:scale(1.3)}to{transform:scale(1.04)}}
    .ap-places li{cursor:default}
    /* Cartes Afrique et Côte d’Ivoire : pièces qui s’assemblent, liaisons qui circulent */
    .ap-carte.montee .liaisons path{stroke-dasharray:3 17;animation:ayufFlux 1.1s linear infinite}
    @keyframes ayufFlux{to{stroke-dashoffset:-20}}
    .ap-carte .lieux path{cursor:pointer}
    @media(max-width:740px){.ayuf-descendre{right:18px;bottom:20px;width:48px;height:48px}.ayuf-bande{padding:14px 0}}
  `;
  document.head.append(css);

  const BLOCS='.ap-places li,.solution,.case,.news-card,.product,.model-card,.category-card,.service-row,.contact-card,.spec,.feature-points>div,.check-row,.form-card,.side-card,.wide-cta,.logos-partenaires,.partenaires,.article-content,.article-aside,.notice,.filters,.ap-awards li,.ap-team img,.ap-steps li,.real-gallery a,.project-gallery img,.catalog-top';
  const MEDIAS='.feature-photo,.detail-image,.leader-photo,.ap-portrait,.ap-carte';
  const TEXTES='.section-head p,.section-head .kicker,.section-head .text-link,.gallery-head p,.feature-text>p,.feature-text .kicker,.feature-subtitle,.feature-text>.btn,.ap-leader .kicker,.ap-bio p,.ap-map .kicker,.detail .kicker,.detail p';
  const DEPUIS_GAUCHE='.service-row,.spec,.feature-points>div,.check-row,.ap-awards li,.ap-steps li,.notice,.article-content,.form-card,.filters,.catalog-top';
  const DEPUIS_DROITE='.side-card,.article-aside,.contact-card';
  const BALAYES='.case,.ap-team img,.real-gallery a,.project-gallery img';
  const NETTOYER='transform,opacity,visibility,clipPath,transition,willChange';

  // ---------- Défilement souple (souris seulement) et barre de progression
  let lenis=null;
  if(window.Lenis&&souris){
    lenis=new Lenis({lerp:.11,prevent:n=>!!n.closest?.('dialog,.cart-panel,.site-search,select,textarea')});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
  }
  const barre=document.createElement('div');barre.className='ayuf-progression';document.body.append(barre);
  gsap.to(barre,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});

  let contexte=null,observateur=null,passage=0;
  const polices=Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,700))]);

  // ---------- Écran de chargement, repris en plus court au changement de page
  const [haut,bas]=$$(':scope>i',rideau),marque=$('.ouverture-marque',rideau),ciel=$('.ol-ciel',rideau),maison=$('.ol-maison',rideau),ayuf=$$('.ol-ayuf path',rideau),holding=$$('.ol-holding path',rideau),jauge=$('.ol-jauge span',rideau),chiffre=$('.ol-jauge b',rideau);
  let leve,rideauLeve=new Promise(r=>leve=r),enPassage=false,sortie=null,passages=0;
  rideau.style.animation='none';
  const attend=ms=>new Promise(r=>setTimeout(r,ms));
  // Le logo s'assemble : le ciel descend, la maison monte, le toit apparaît entre les deux
  function assemblerLogo(v=1){
    return gsap.timeline({defaults:{ease:'power4.out'}})
      .to($('.ol-cadre',rideau),{opacity:0,duration:.35*v},.35*v)
      .fromTo(ciel,{y:-130,opacity:0},{y:0,opacity:1,duration:.8*v},0)
      .fromTo(maison,{y:150,opacity:0},{y:0,opacity:1,duration:.8*v},.08*v)
      .fromTo(ayuf,{y:60,opacity:0},{y:0,opacity:1,duration:.5*v,stagger:.06*v,ease:'back.out(2)'},.5*v)
      .fromTo(holding,{y:80,opacity:0},{y:0,opacity:1,duration:.55*v,stagger:.045*v,ease:'back.out(1.8)'},.6*v);
  }
  // L'écran s'ouvre en deux le long du toit
  function ouvrirRideau(){
    sortie=gsap.timeline({onComplete:()=>rideau.classList.add('prete')})
      .to(marque,{scale:1.25,opacity:0,duration:.35,ease:'power2.in'})
      .to(haut,{yPercent:-64,duration:.95,ease:'power4.inOut'},.12)
      .to(bas,{yPercent:70,duration:.95,ease:'power4.inOut'},.12)
      .add(()=>leve(),.5);
  }
  (async()=>{
    const direct=location.hash.length>1&&location.hash!=='#accueil';
    rideau.classList.add('vive');
    const logo=assemblerLogo(direct?.7:1);
    // La jauge suit le vrai chargement : police et images visibles de la page
    const images=$$('.page.active img').filter(i=>i.loading!=='lazy'&&!i.complete).slice(0,12);
    const taches=[polices,...images.map(i=>new Promise(r=>{i.addEventListener('load',r,{once:true});i.addEventListener('error',r,{once:true})}))];
    const part={v:0};let faites=0;
    const avancer=(v,duration)=>new Promise(r=>gsap.to(part,{v,duration,ease:'power2.out',overwrite:true,onComplete:r,onUpdate:()=>{jauge.style.setProperty('--part',part.v);chiffre.textContent=Math.round(part.v*100)+' %'}}));
    avancer(.35,.6);
    taches.forEach(t=>t.then(()=>{faites++;if(faites<taches.length)avancer(Math.max(part.v,.35+.55*faites/taches.length),.4)}));
    await Promise.race([Promise.all([Promise.all(taches),attend(direct?500:900)]),attend(3500)]); // jamais bloqué, même avec une connexion lente
    await Promise.all([avancer(1,.45),logo.then()]);
    await attend(direct?60:220);
    ouvrirRideau();
    await attend(1500);if(passages)return;leve();rideau.classList.add('prete');
  })();
  function transition(changer){
    if(enPassage){changer();return}
    enPassage=true;passages++;sortie?.kill();leve();rideauLeve=new Promise(r=>leve=r);
    gsap.killTweensOf([haut,bas,marque]);
    rideau.classList.remove('prete');rideau.classList.add('passage');
    gsap.set(marque,{scale:1,opacity:0});
    gsap.timeline()
      .fromTo(haut,{yPercent:-64},{yPercent:0,duration:.48,ease:'power3.inOut'},0)
      .fromTo(bas,{yPercent:70},{yPercent:0,duration:.48,ease:'power3.inOut'},0)
      .set(marque,{opacity:1},.3)
      .add(assemblerLogo(.45),.3)
      .add(()=>{changer();enPassage=false;ouvrirRideau()},.95);
  }

  // ---------- Titres et blocs
  function titre(el,delay=0,grand=false){
    const split=new SplitText(el,{type:grand?'words,chars':'words',mask:'words',wordsClass:'mot'});
    gsap.set(el,{opacity:1});
    gsap.from(grand?split.chars:split.words,{yPercent:130,rotation:grand?14:7,transformOrigin:'0% 100%',duration:grand?1:1.05,ease:'power4.out',stagger:grand?.022:.07,delay,onComplete:()=>{split.revert();gsap.set(el,{clearProps:NETTOYER})}});
  }
  function compter(el){
    const m=el.textContent.match(/\d+/);if(!m||el.children.length)return;
    const [avant,apres]=[el.textContent.slice(0,m.index),el.textContent.slice(m.index+m[0].length)],n={v:m[0].length===4?1990:0};
    gsap.to(n,{v:+m[0],duration:1.8,ease:'power3.out',onUpdate:()=>{el.textContent=avant+Math.round(n.v)+apres}});
  }
  function entree(el,rang){
    const delay=Math.min(rang,8)*.1,fini={clearProps:NETTOYER,delay};
    el.style.transition='none';
    if(el.matches('.ap-carte')){assembler(el);return}
    if(el.matches('.partenaires')){montrerPartenaires(el);return}
    if(el.matches('.logos-partenaires')){montrerLogos(el);return}
    if(el.matches(MEDIAS)){
      gsap.set(el,{opacity:1});
      gsap.fromTo(el,{clipPath:'inset(50% 50% 50% 50% round 60px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1.35,ease:'power4.inOut',...fini});
      if(!el.matches('.feature-photo'))gsap.fromTo($('img',el),{scale:1.45},{scale:1,duration:1.9,ease:'power3.out',delay,clearProps:'transform'});
      return;
    }
    if(el.matches('.wide-cta')){
      gsap.set(el,{opacity:1});
      gsap.fromTo(el,{clipPath:'inset(0% 50% 0% 50% round 50px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',duration:1.2,ease:'power4.inOut',...fini});
      $$('h2',el).forEach(h=>titre(h,.65));
      gsap.from($$('p,.btn',el),{y:40,opacity:0,duration:.8,stagger:.12,delay:.9,ease:'back.out(1.8)',clearProps:NETTOYER});
      return;
    }
    if(el.matches(BALAYES)){
      gsap.set(el,{opacity:1});
      gsap.fromTo(el,{clipPath:'inset(100% 0% 0% 0%)',y:80},{clipPath:'inset(0% 0% 0% 0%)',y:0,duration:1.15,ease:'power4.out',...fini});
      return;
    }
    if(el.matches(DEPUIS_GAUCHE)||el.matches(DEPUIS_DROITE)){
      gsap.fromTo(el,{x:el.matches(DEPUIS_DROITE)?110:-110,opacity:0},{x:0,opacity:1,duration:1,ease:'power4.out',...fini});
      return;
    }
    if(el.matches(BLOCS)){
      gsap.fromTo(el,{y:130,scale:.84,rotation:rang%2?4:-4,opacity:0},{y:0,scale:1,rotation:0,opacity:1,duration:1.1,ease:'back.out(1.5)',...fini});
      const image=$('.solution-img img,.news-visual',el);
      if(image){image.style.transition='none';gsap.fromTo(image,{scale:1.5},{scale:1,duration:1.7,ease:'power3.out',delay,clearProps:'transform,transition'})}
      return;
    }
    gsap.fromTo(el,{y:44,opacity:0},{y:0,opacity:1,duration:.95,ease:'power4.out',...fini});
  }

  // ---------- Cartes Afrique et Côte d’Ivoire : les pièces volent et s’assemblent,
  // les lieux d’AYUF passent au rouge, puis les liaisons partent d’Abidjan
  function assembler(el){
    const q=s=>$$(s,el),zones=q('.zones path'),lieux=q('.lieux path'),liaisons=q('.liaisons path'),traits=q('.traits path'),points=q('.points circle'),noms=q('.noms text'),legende=$('figcaption',el);
    const cadre=$('svg',el).viewBox.baseVal,cx=cadre.x+cadre.width/2,cy=cadre.y+cadre.height/2,hasard=gsap.utils.random;
    const pieces=[...zones,...lieux],departs=pieces.map(p=>{const b=p.getBBox();return{x:(b.x+b.width/2-cx)*.75+hasard(-90,90),y:(b.y+b.height/2-cy)*.75+hasard(-90,90)}});
    el.classList.remove('montee');
    gsap.set(el,{opacity:1});
    gsap.set(pieces,{x:i=>departs[i].x,y:i=>departs[i].y,rotation:()=>hasard(-80,80),scale:.35,opacity:0,transformOrigin:'50% 50%'});
    gsap.set(lieux,{fill:'#005ebf'});
    gsap.set([...points,...noms],{scale:0,opacity:0,transformOrigin:'50% 50%'});
    gsap.set([...liaisons,...traits],{drawSVG:'0%',opacity:0});
    gsap.set(legende,{y:30,opacity:0});
    const tl=gsap.timeline({scrollTrigger:{trigger:el,start:'top 68%',once:true}});
    tl.to(pieces,{x:0,y:0,rotation:0,scale:1,opacity:1,duration:1.25,ease:'expo.out',stagger:{amount:.75,from:'random'}},el.dataset.carte==='afrique'?0:.25)
      .to(legende,{y:0,opacity:1,duration:.7,ease:'power3.out'},1.1)
      .addLabel('lieux',1.9);
    points.forEach((point,i)=>{
      const nom=point.dataset.lieu,de=liste=>liste.filter(x=>x.dataset.lieu===nom),t=1.9+i*.42;
      const traces=[...de(liaisons),...de(traits)];
      if(traces.length)tl.set(traces,{opacity:1},t).to(traces,{drawSVG:'100%',duration:.6,ease:'power2.inOut'},t);
      tl.to(de(lieux),{keyframes:[{scale:1.22,fill:'#ed1c24',duration:.28,ease:'power2.out'},{scale:1,duration:.7,ease:'elastic.out(1,.45)'}]},t+.3)
        .to([point,...de(noms)],{scale:1,opacity:1,duration:.6,ease:'back.out(2.5)'},t+.35);
    });
    tl.add(()=>{gsap.set(liaisons,{clearProps:'strokeDasharray,strokeDashoffset'});el.classList.add('montee')});
  }
  // Survol d’un lieu : il se soulève sur les cartes et sa pastille répond
  const lieuxCartes=$$('.ap-carte .lieux path'),nomLieu=t=>t.split('·')[0].trim();
  const soulever=(nom,oui)=>{
    const formes=lieuxCartes.filter(p=>p.dataset.lieu===nom&&p.closest('.montee')),puces=$$('.ap-places li').filter(l=>nomLieu(l.textContent)===nom);
    if(formes.length)gsap.to(formes,{scale:oui?1.14:1,transformOrigin:'50% 50%',duration:oui?.35:.5,ease:oui?'back.out(3)':'power3.out',overwrite:'auto'});
    if(puces.length)gsap.to(puces,{y:oui?-5:0,duration:.3});
  };
  [...lieuxCartes.map(p=>[p,p.dataset.lieu]),...$$('.ap-places li').map(l=>[l,nomLieu(l.textContent)])].forEach(([n,nom])=>{
    n.addEventListener('pointerenter',()=>soulever(nom,true));n.addEventListener('pointerleave',()=>soulever(nom,false));
  });

  // ---------- Partenaires : chaque panneau passe à l'honneur à tour de rôle, la souris ou le doigt choisit
  const scene=$('.partenaires'),panneaux=scene?$$('li',scene):[];
  let enVue=false,retenu=false,pause=0;
  const honorer=n=>panneaux.forEach(p=>p.classList.toggle('actif',p===n));
  function montrerPartenaires(el){
    honorer(null);gsap.set(el,{opacity:1});
    gsap.fromTo(panneaux,{y:120,rotation:i=>i%2?7:-7,opacity:0},{y:0,rotation:0,opacity:1,duration:1,ease:'back.out(1.5)',stagger:.09,clearProps:'transform,opacity'});
    gsap.fromTo($$('i',el),{scale:0},{scale:1,duration:.8,ease:'elastic.out(1,.5)',stagger:.09,delay:.35,clearProps:'transform'});
    pause=Date.now()+1300;
  }
  if(scene){
    new IntersectionObserver(v=>{enVue=v[0].isIntersecting},{threshold:.3}).observe(scene);
    setInterval(()=>{
      if(!enVue||retenu||document.hidden||Date.now()<pause)return;
      honorer(panneaux[(panneaux.findIndex(p=>p.classList.contains('actif'))+1)%panneaux.length]);pause=Date.now()+2300;
    },150);
    panneaux.forEach(p=>{
      p.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){retenu=true;honorer(p)}});
      p.addEventListener('click',()=>{honorer(p);pause=Date.now()+5000});
    });
    scene.addEventListener('pointerleave',()=>{retenu=false;pause=Date.now()+1200});
  }

  // ---------- Logos des partenaires : arrivée en vague, puis un cadre voyage d'un logo à l'autre
  const mur=$('.logos-partenaires'),cases=mur?$$('li',mur):[];
  let murVu=false,murRetenu=false,murPause=Infinity,vise=null,cadreLogo=null;
  function viser(c,duration=.75){
    vise=c;cases.forEach(x=>x.classList.toggle('vif',x===c));
    const place={x:c.offsetLeft,y:c.offsetTop,width:c.offsetWidth,height:c.offsetHeight};
    if(!+gsap.getProperty(cadreLogo,'opacity'))gsap.set(cadreLogo,place);
    gsap.to(cadreLogo,{...place,opacity:1,duration,ease:'power4.inOut',overwrite:true});
  }
  function montrerLogos(el){
    const rang=i=>(cases[i].offsetLeft/190+cases[i].offsetTop/120)*.06;
    gsap.set(el,{opacity:1});gsap.set(cadreLogo,{opacity:0});cases.forEach(c=>c.classList.remove('vif'));
    gsap.fromTo(cases,{clipPath:'circle(0% at 50% 50%)',y:50},{clipPath:'circle(75% at 50% 50%)',y:0,duration:.95,ease:'power3.out',delay:i=>rang(i),clearProps:'clipPath,transform'});
    gsap.fromTo(cases.map(c=>$('img',c)),{scale:.2,rotation:i=>i%2?25:-25},{scale:1,rotation:0,duration:1.1,ease:'back.out(2)',delay:i=>rang(i)+.12,clearProps:'transform'});
    murPause=Date.now()+1900;
  }
  if(mur){
    cadreLogo=document.createElement('li');cadreLogo.className='cadre';cadreLogo.setAttribute('aria-hidden','true');mur.append(cadreLogo);
    new IntersectionObserver(v=>{murVu=v[0].isIntersecting},{threshold:.15}).observe(mur);
    const glissant=()=>mur.scrollWidth>mur.clientWidth+20;
    mur.addEventListener('touchstart',()=>{murPause=Date.now()+5000},{passive:true});
    const visible=c=>{const b=c.getBoundingClientRect();return b.top>90&&b.bottom<innerHeight};
    setInterval(()=>{
      if(!murVu||murRetenu||document.hidden||Date.now()<murPause)return;
      const choix=cases.filter(c=>c!==vise&&visible(c));
      if(choix.length){
        const c=glissant()?cases[(cases.indexOf(vise)+gsap.utils.random(3,6,1))%cases.length]:gsap.utils.random(choix);viser(c);
        // Mur glissant (mobile et tablette) : il avance tout seul vers le logo choisi
        if(glissant())mur.scrollTo({left:c.offsetLeft-(mur.clientWidth-c.offsetWidth)/2,behavior:'smooth'});
      }
      murPause=Date.now()+1900;
    },150);
    cases.forEach(c=>{
      c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&murPause!==Infinity){murRetenu=true;viser(c,.4)}});
      c.addEventListener('click',()=>{viser(c,.4);murPause=Date.now()+4000});
    });
    mur.addEventListener('pointerleave',()=>{murRetenu=false;murPause=Math.max(murPause,Date.now()+900)});
    addEventListener('resize',()=>{if(vise)viser(vise,.01)});
  }

  // ---------- Accueil : bande de texte géante et bouton de défilement
  const accueil=document.getElementById('page-accueil'),bande=document.createElement('div');
  bande.className='ayuf-bande';bande.setAttribute('aria-hidden','true');
  const mots=['Événementiel','Stands','Chapiteaux','Mobilier','Logistique','Immobilier'].map(m=>`<span>${m}</span>`).join('');
  bande.innerHTML=`<div>${mots}${mots}${mots}${mots}</div>`;
  $('#events-showcase')?.after(bande);
  const descendre=document.createElement('button');descendre.type='button';descendre.className='ayuf-descendre';descendre.textContent='↓';descendre.setAttribute('aria-label','Voir la suite');
  $('.hero',accueil)?.append(descendre);
  descendre.onclick=()=>{const y=$('#events-showcase').getBoundingClientRect().top+scrollY-$('header').offsetHeight;lenis?lenis.scrollTo(y,{duration:1.3}):scrollTo({top:y,behavior:'smooth'})};

  function scenesAccueil(){
    // Haut de page : la photo s'ouvre en grand, puis se resserre quand on descend.
    gsap.fromTo('.hero-img,.hero-video',{scale:1.5},{scale:1.08,duration:2.4,ease:'power3.out'});
    gsap.fromTo(descendre,{y:-60,opacity:0},{y:0,opacity:1,duration:.9,delay:1.2,ease:'bounce.out',onComplete:()=>gsap.to(descendre,{y:12,duration:.7,repeat:-1,yoyo:true,ease:'sine.inOut'})});
    const lien={trigger:'.hero',start:'top top',end:'bottom top',scrub:true};
    gsap.fromTo('.hero',{clipPath:'inset(0% 0% 0% 0% round 0px)'},{clipPath:'inset(0% 5% 9% 5% round 44px)',ease:'none',scrollTrigger:lien});
    gsap.to('.hero-content',{yPercent:-55,opacity:.15,ease:'none',scrollTrigger:lien});
    // Bande géante : avance seule et accélère avec le défilement.
    const piste=bande.firstElementChild,marche=gsap.to(piste,{xPercent:-50,duration:26,ease:'none',repeat:-1});
    ScrollTrigger.create({trigger:bande,start:'top bottom',end:'bottom top',onUpdate:s=>{
      const v=gsap.utils.clamp(-7,7,s.getVelocity()/260);
      gsap.to(marche,{timeScale:(v<0?-1:1)*(1+Math.abs(v)),duration:.25,overwrite:true});
      gsap.to(marche,{timeScale:v<0?-1:1,duration:1.1,delay:.25});
    },onToggle:s=>s.isActive?marche.play():marche.pause()});
    if(marche.totalTime()===0)marche.totalTime(marche.duration()*20); // permet de repartir en arrière
    // Scène des événements
    const scene=$('#immersion-stage');
    gsap.fromTo(scene,{clipPath:'inset(14% 12% 14% 12% round 50px)',scale:.92},{clipPath:'inset(0% 0% 0% 0% round 6px)',scale:1,ease:'none',scrollTrigger:{trigger:scene,start:'top 95%',end:'top 35%',scrub:.5}});
    gsap.from('.event-chip,.play-toggle',{y:50,scale:.5,opacity:0,duration:.7,stagger:.07,ease:'back.out(2)',clearProps:NETTOYER,scrollTrigger:{trigger:'.event-filters',start:'top 92%'}});
    gsap.from('.ev-thumb',{x:220,opacity:0,duration:1,stagger:.09,ease:'power4.out',clearProps:NETTOYER,scrollTrigger:{trigger:'.events-carousel',start:'top 96%'},onStart(){this.targets().forEach(t=>t.style.transition='none')}});
  }
  function scenesPage(active){
    // Photos qui glissent dans leur cadre pendant le défilement.
    $$('.feature-photo img',active).forEach(i=>gsap.fromTo(i,{scale:1.3,yPercent:-11},{scale:1.3,yPercent:11,ease:'none',scrollTrigger:{trigger:i.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
    $$('.case img',active).forEach((i,k)=>gsap.fromTo(i,{scale:1.28,yPercent:k%2?10:-10},{scale:1.28,yPercent:k%2?-10:10,ease:'none',scrollTrigger:{trigger:i.closest('.case'),start:'top bottom',end:'bottom top',scrub:true}}));
    const fond=$('.ap-hero>img',active);
    if(fond)gsap.fromTo(fond,{scale:1.35},{scale:1.1,duration:2.2,ease:'power3.out'});
    // Colonnes de la galerie : vitesses différentes sur grand écran.
    if(large())$$('.ap-story .case',active).forEach((c,k)=>gsap.fromTo(c,{marginTop:[0,70,140][k]},{marginTop:[0,0,0][k],ease:'none',scrollTrigger:{trigger:c.parentElement,start:'top bottom',end:'center center',scrub:.6}}));
  }

  // ---------- Titre du projet dans la scène : mot par mot à chaque changement
  const titreScene=$('#stage-title');let splitScene=null,texteScene='';
  if(titreScene)new MutationObserver(()=>{
    const t=titreScene.textContent;if(!t||t===texteScene)return;texteScene=t;
    splitScene?.revert();if(titreScene.textContent!==t)titreScene.textContent=t;
    splitScene=new SplitText(titreScene,{type:'words',mask:'words',wordsClass:'mot'});
    gsap.from(splitScene.words,{yPercent:130,rotation:8,duration:.85,stagger:.06,ease:'power4.out'});
    gsap.from('#media-caption-title',{x:-40,opacity:0,duration:.7,ease:'power3.out',clearProps:'transform,opacity'});
  }).observe(titreScene,{childList:true});

  // ---------- Ouverture d'une page
  async function page(){
    const numero=++passage;
    observateur?.disconnect();contexte?.revert();
    lenis?.scrollTo(0,{immediate:true,force:true});
    const active=$('.page.active');if(!active)return;
    contexte=gsap.context(()=>{});
    const tete=$('.hero,.page-hero',active),garder=el=>!el.closest('dialog,.lightbox');
    const dansBloc=el=>el.closest(BLOCS+','+MEDIAS);
    const blocs=$$(BLOCS+','+MEDIAS,active).filter(el=>garder(el)&&!el.parentElement.closest(BLOCS+','+MEDIAS));
    const titres=$$('h1,h2',active).filter(el=>garder(el)&&!dansBloc(el)&&el.textContent.trim()&&!tete?.contains(el));
    const textes=$$(TEXTES,active).filter(el=>garder(el)&&!dansBloc(el)&&!tete?.contains(el));
    const h1=tete&&$('h1',tete),suite=tete?$$('.crumb,.eyebrow,p,.btn',tete):[];
    contexte.add(()=>gsap.set([h1,...suite,...blocs,...titres,...textes].filter(Boolean),{opacity:0}));
    await polices;await rideauLeve;if(numero!==passage)return;

    contexte.add(()=>{
      if(h1)titre(h1,0,true);
      if(suite.length){
        suite.forEach(el=>el.style.transition='none');
        gsap.fromTo(suite,{x:-70,opacity:0},{x:0,opacity:1,duration:.9,ease:'power4.out',stagger:.1,delay:.35,clearProps:NETTOYER});
        $$('.eyebrow',tete).filter(e=>/\d/.test(e.textContent)).forEach(compter);
      }
      if(tete?.matches('.page-hero:not(.ap-hero)'))gsap.fromTo(tete,{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.9,ease:'power4.inOut',clearProps:'clipPath'});
      if(active===accueil)scenesAccueil();
      scenesPage(active);
    });
    observateur=new IntersectionObserver(vus=>{
      const visibles=vus.filter(v=>v.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
      let rang=0;
      contexte.add(()=>visibles.forEach(v=>{
        observateur.unobserve(v.target);
        if(v.target.matches('h1,h2'))titre(v.target);else entree(v.target,rang++);
        if(v.target.matches('.ap-story .case'))$$('b',v.target).forEach(compter);
        if(v.target.matches('.ap-awards li'))$$('b',v.target).forEach(compter);
      }));
    },{threshold:.06,rootMargin:'0px 0px -5% 0px'});
    [...blocs,...titres,...textes].forEach(el=>observateur.observe(el));
    ScrollTrigger.refresh();
  }

  // Les images arrivent après coup : on recale les effets liés au défilement.
  let minuterie;new ResizeObserver(()=>{clearTimeout(minuterie);minuterie=setTimeout(()=>ScrollTrigger.refresh(),200)}).observe($('main'));

  // ---------- Pied de page, présent partout
  const pied=$('footer');
  if(pied)new IntersectionObserver(v=>{
    if(!v[0].isIntersecting)return;
    gsap.killTweensOf($$('.footer-grid>*,.social-row a',pied));
    gsap.fromTo($$('.footer-grid>*',pied),{y:90,opacity:0},{y:0,opacity:1,duration:1,stagger:.12,ease:'power4.out',clearProps:NETTOYER});
    gsap.fromTo($$('.social-row a',pied),{scale:0,rotation:-180},{scale:1,rotation:0,duration:.7,stagger:.06,delay:.35,ease:'back.out(2)',clearProps:'transform'});
  },{threshold:.12}).observe(pied);

  // ---------- Souris : boutons aimantés, pastille « Voir », photo du haut qui suit
  if(souris){
    const curseur=document.createElement('div');curseur.className='ayuf-curseur';curseur.textContent='Voir';document.body.append(curseur);
    gsap.set(curseur,{scale:0});
    const cx=gsap.quickTo(curseur,'x',{duration:.35,ease:'power3'}),cy=gsap.quickTo(curseur,'y',{duration:.35,ease:'power3'});
    const cibles='.solution-img,.case[href],.news-card,.product>img,.real-gallery a,.ev-thumb,.model-card';
    let dessus=null,bouton=null;
    addEventListener('pointermove',e=>{
      cx(e.clientX);cy(e.clientY);
      const c=e.target.closest?.(cibles)||null;
      if(c!==dessus){dessus=c;gsap.to(curseur,{scale:c?1:0,opacity:c?.95:0,duration:.35,ease:c?'back.out(2)':'power2.in',overwrite:'auto'})}
      const b=e.target.closest?.('.btn:not(.add-cart),.ayuf-descendre')||null;
      if(bouton&&b!==bouton)gsap.to(bouton,{'--ax':'0px','--ay':'0px',duration:.6,ease:'elastic.out(1,.4)'});
      bouton=b;
      if(b){const r=b.getBoundingClientRect();gsap.to(b,{'--ax':(e.clientX-r.left-r.width/2)*.28+'px','--ay':(e.clientY-r.top-r.height/2)*.4+'px',duration:.3})}
      if(accueil.classList.contains('active')&&scrollY<700)gsap.to('.hero-img',{xPercent:(.5-e.clientX/innerWidth)*4,yPercent:(.5-e.clientY/innerHeight)*4,duration:1.2,ease:'power2.out',overwrite:'auto'});
    },{passive:true});
    css.textContent+='.btn,.ayuf-descendre{translate:var(--ax,0) var(--ay,0)}';
  }
  // Menu : les rubriques tombent en cascade.
  $('.nav-dropdown')?.addEventListener('toggle',e=>{if(e.target.open)gsap.fromTo($$('.mega-menu a',e.target),{y:-24,opacity:0},{y:0,opacity:1,duration:.45,stagger:.05,ease:'back.out(1.7)',clearProps:NETTOYER})});

  // ---------- Boutique : les résultats rebondissent après un filtre ou un tri
  let attente;
  function cascade(){
    clearTimeout(attente);
    attente=setTimeout(()=>{
      const cartes=$$('#shop-products .product:not([hidden])').filter(c=>{const r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
      cartes.forEach(c=>{observateur?.unobserve(c);c.style.transition='none'});
      gsap.killTweensOf(cartes);
      gsap.fromTo(cartes,{y:70,scale:.7,rotation:i=>i%2?6:-6,opacity:0},{y:0,scale:1,rotation:0,opacity:1,duration:.75,ease:'back.out(1.7)',stagger:.05,clearProps:NETTOYER});
    },120);
  }
  ['product-search','filter-kind','filter-category','sort-products'].forEach(id=>document.getElementById(id)?.addEventListener('input',cascade));
  document.getElementById('clear-shop-filters')?.addEventListener('click',cascade);
  // Réalisations ajoutées par « Afficher plus »
  document.getElementById('gallery-more-btn')?.addEventListener('click',()=>setTimeout(()=>ScrollTrigger.refresh(),60));

  // Ajout au panier : la photo rejoint le bouton Panier.
  document.addEventListener('click',e=>{
    const image=$('img',e.target.closest('.add-cart')?.closest('.product')||document.createElement('i')),panier=document.getElementById('cart-open'),compteur=document.getElementById('cart-count');
    if(!image||!panier)return;
    const a=image.getBoundingClientRect(),b=panier.getBoundingClientRect();
    if(!a.width||!b.width)return;
    const vol=image.cloneNode();vol.removeAttribute('loading');vol.removeAttribute('style');vol.alt='';vol.className='ayuf-vol';
    Object.assign(vol.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
    ($('dialog[open]')||document.body).append(vol);
    const x=b.left+b.width/2-(a.left+a.width/2),y=b.top+b.height/2-(a.top+a.height/2);
    gsap.timeline({onComplete:()=>vol.remove()})
      .to(vol,{scale:1.12,duration:.18,ease:'power2.out'},0)
      .to(vol,{x,duration:.8,ease:'power2.in'},.12).to(vol,{y,duration:.8,ease:'power1.out'},.12)
      .to(vol,{scale:.08,rotation:200,opacity:.35,duration:.8,ease:'power2.in'},.12)
      .fromTo(compteur,{scale:2.2},{scale:1,duration:.8,ease:'elastic.out(1.2,.4)',clearProps:'transform'},.88);
  });

  // Fenêtres (fiche produit, reçu, photo agrandie) : ouverture animée et fond immobile.
  new MutationObserver(liste=>liste.forEach(({target:d})=>{
    if(!(d instanceof HTMLDialogElement))return;
    if(!d.open){if(!$('dialog[open]'))lenis?.start();return}
    lenis?.stop();
    gsap.fromTo(d,{y:120,scale:.8,opacity:0},{y:0,scale:1,opacity:1,duration:.6,ease:'back.out(1.5)',clearProps:NETTOYER});
    const photo=$('.fiche-visuel>img',d);
    if(photo)gsap.fromTo(photo,{clipPath:'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.8,delay:.15,ease:'power4.inOut',clearProps:'clipPath'});
    const lignes=$$('.fiche>div:last-child>*,.recu-tete~*',d);
    if(lignes.length)gsap.fromTo(lignes,{x:50,opacity:0},{x:0,opacity:1,duration:.6,ease:'power3.out',stagger:.06,delay:.2,clearProps:NETTOYER});
  })).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});

  window.ayufAnime={page,transition};
})();
