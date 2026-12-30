// Animations de la maquette AYUF (GSAP, ScrollTrigger, SplitText et Lenis, sans 3D).
// La scène « Nos équipes en action », son carrousel et les cartes ne sont jamais touchés ici.
(() => {
  if(!window.gsap||!window.ScrollTrigger||!window.SplitText||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  gsap.registerPlugin(ScrollTrigger,SplitText);
  document.documentElement.classList.add('ayuf-anime');
  const css=document.createElement('style');
  css.textContent=`
    html.ayuf-anime{scroll-behavior:auto}
    html.lenis,html.lenis body{height:auto}.lenis.lenis-stopped{overflow:clip}
    .ayuf-anime .page.active,.ayuf-anime .page.active .section-head,.ayuf-anime .page.active .feature,.ayuf-anime .page.active .form-card{animation:none}
    .mot-mask{padding:.18em .04em .2em;margin:-.18em -.04em -.2em}
    .feature-photo{overflow:hidden}
    .ayuf-vol{position:fixed;z-index:80;object-fit:contain;background:#fff;border-radius:10px;box-shadow:0 14px 34px rgba(7,34,54,.28);pointer-events:none}
  `;
  document.head.append(css);

  const IGNORER='#events-showcase,.map-layout,dialog';
  const BLOCS='.solution,.case,.news-card,.product,.model-card,.category-card,.service-row,.contact-card,.spec,.feature-points>div,.check-row,.form-card,.side-card,.wide-cta,.partners,.article-content,.article-aside,.notice,.filters,.ap-awards li,.ap-team img,.ap-steps li';
  const MEDIAS='.feature-photo,.detail-image,.leader-photo,.ap-portrait';
  const TEXTES='.section-head p,.section-head .kicker,.section-head .text-link,.gallery-head p,.feature-text>p,.feature-subtitle,.feature-text>.btn,.leader-copy>p,.leader-copy>.btn,.leader-copy>.kicker,.ap-leader .kicker,.ap-lead';
  const NETTOYER='transform,opacity,visibility,clipPath,transition,willChange';

  // Défilement souple, seulement à la souris : le défilement tactile reste celui du téléphone.
  let lenis=null;
  if(window.Lenis&&matchMedia('(hover:hover) and (pointer:fine)').matches){
    lenis=new Lenis({lerp:.13,prevent:n=>!!n.closest?.('dialog,.cart-panel,.site-search,select,textarea')});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
  }

  let contexte=null,observateur=null,passage=0;
  const polices=Promise.race([document.fonts?.ready,new Promise(r=>setTimeout(r,700))]);

  function titre(el,delay=0){
    const split=new SplitText(el,{type:'words',mask:'words',wordsClass:'mot'});
    gsap.set(el,{opacity:1});
    gsap.from(split.words,{yPercent:115,duration:.95,ease:'power4.out',stagger:.055,delay,onComplete:()=>{split.revert();gsap.set(el,{clearProps:NETTOYER})}});
  }
  function entree(el,delay){
    el.style.transition='none';
    if(el.matches(MEDIAS)){
      gsap.set(el,{opacity:1});
      gsap.fromTo(el,{clipPath:'inset(0% 0% 100% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.2,ease:'power3.inOut',delay,clearProps:NETTOYER});
      return;
    }
    const bloc=el.matches(BLOCS);
    gsap.fromTo(el,{y:bloc?54:26,opacity:0},{y:0,opacity:1,duration:bloc?.9:.8,ease:'power3.out',delay,clearProps:NETTOYER});
    const image=el.querySelector('.solution-img img');
    if(image){image.style.transition='none';gsap.fromTo(image,{scale:1.28},{scale:1,duration:1.4,ease:'power3.out',delay,clearProps:'transform,transition'})}
  }

  async function page(){
    const numero=++passage;
    observateur?.disconnect();contexte?.revert();
    lenis?.scrollTo(0,{immediate:true,force:true});
    const active=document.querySelector('.page.active');if(!active)return;
    contexte=gsap.context(()=>{},active);
    const tete=active.querySelector('.hero,.page-hero');
    const garder=el=>!el.closest(IGNORER);
    const blocs=[...active.querySelectorAll(BLOCS+','+MEDIAS)].filter(el=>garder(el)&&!el.parentElement.closest(BLOCS+','+MEDIAS));
    const dansBloc=el=>el.closest(BLOCS+','+MEDIAS);
    const titres=[...active.querySelectorAll('h1,h2')].filter(el=>garder(el)&&!dansBloc(el)&&el.textContent.trim()&&!tete?.contains(el));
    const textes=[...active.querySelectorAll(TEXTES)].filter(el=>garder(el)&&!dansBloc(el)&&!tete?.contains(el));
    const h1=tete?.querySelector('h1'),suite=tete?[...tete.querySelectorAll('.crumb,.eyebrow,p,.btn')]:[];
    contexte.add(()=>gsap.set([h1,...suite,...blocs,...titres,...textes].filter(Boolean),{opacity:0}));
    await polices;if(numero!==passage)return;

    contexte.add(()=>{
      // Haut de page : joué à chaque ouverture, une fois la page affichée.
      if(h1)titre(h1,.15);
      if(suite.length){suite.forEach(el=>el.style.transition='none');gsap.fromTo(suite,{y:22,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out',stagger:.09,delay:.4,clearProps:NETTOYER})}
      const fonds=active.querySelectorAll('.hero-img,.hero-video');
      if(fonds.length){
        gsap.fromTo('.hero',{clipPath:'inset(7% 4% 7% 4%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.3,ease:'power3.inOut',clearProps:'clipPath'});
        gsap.fromTo('.hero-img',{scale:1.18},{scale:1.04,duration:2.2,ease:'power3.out'});
        gsap.to('.hero-content',{yPercent:-28,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
        gsap.to('.hero-img',{yPercent:9,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
      }
      // Léger glissement de la photo pendant le défilement.
      active.querySelectorAll('.feature-photo img').forEach(img=>gsap.fromTo(img,{scale:1.14,yPercent:-5},{scale:1.14,yPercent:5,ease:'none',scrollTrigger:{trigger:img.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
    });
    observateur=new IntersectionObserver(vus=>{
      const visibles=vus.filter(v=>v.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);
      contexte.add(()=>visibles.forEach((v,i)=>{
        observateur.unobserve(v.target);
        v.target.matches('h1,h2')?titre(v.target):entree(v.target,Math.min(i,8)*.08);
      }));
    },{threshold:.08,rootMargin:'0px 0px -6% 0px'});
    [...blocs,...titres,...textes].forEach(el=>observateur.observe(el));
    ScrollTrigger.refresh();
  }

  // Les images arrivent après coup : on recale les effets liés au défilement.
  let minuterie;new ResizeObserver(()=>{clearTimeout(minuterie);minuterie=setTimeout(()=>ScrollTrigger.refresh(),200)}).observe(document.querySelector('main'));

  // Boutique : les résultats réapparaissent en cascade après un filtre ou un tri.
  let attente;
  function cascade(){
    clearTimeout(attente);
    attente=setTimeout(()=>{
      const cartes=[...document.querySelectorAll('#shop-products .product:not([hidden])')].filter(c=>{const r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});
      cartes.forEach(c=>{observateur?.unobserve(c);c.style.transition='none'});
      gsap.killTweensOf(cartes);
      gsap.fromTo(cartes,{y:30,scale:.96,opacity:0},{y:0,scale:1,opacity:1,duration:.55,ease:'power3.out',stagger:.04,clearProps:NETTOYER});
    },120);
  }
  ['product-search','filter-kind','filter-category','sort-products'].forEach(id=>document.getElementById(id)?.addEventListener('input',cascade));
  document.getElementById('clear-shop-filters')?.addEventListener('click',cascade);

  // Ajout au panier : la photo rejoint le bouton Panier.
  document.addEventListener('click',e=>{
    const image=e.target.closest('.add-cart')?.closest('.product')?.querySelector('img'),panier=document.getElementById('cart-open');
    const compteur=document.getElementById('cart-count');
    if(!image||!panier)return;
    const a=image.getBoundingClientRect(),b=panier.getBoundingClientRect();
    if(!a.width||!b.width)return;
    const vol=image.cloneNode();vol.removeAttribute('loading');vol.alt='';vol.className='ayuf-vol';
    Object.assign(vol.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
    (document.querySelector('dialog[open]')||document.body).append(vol);
    const x=b.left+b.width/2-(a.left+a.width/2),y=b.top+b.height/2-(a.top+a.height/2);
    gsap.timeline({onComplete:()=>vol.remove()})
      .to(vol,{x,duration:.75,ease:'power2.in'},0).to(vol,{y,duration:.75,ease:'power1.out'},0)
      .to(vol,{scale:.1,opacity:.35,duration:.75,ease:'power2.in'},0)
      .fromTo(compteur,{scale:1.7},{scale:1,duration:.6,ease:'elastic.out(1,.45)',clearProps:'transform'},.72);
  });

  // Fenêtres (fiche produit, reçu, photo agrandie) : ouverture animée et fond immobile.
  new MutationObserver(liste=>liste.forEach(({target:d})=>{
    if(!(d instanceof HTMLDialogElement))return;
    if(!d.open){if(!document.querySelector('dialog[open]'))lenis?.start();return}
    lenis?.stop();
    gsap.fromTo(d,{y:36,scale:.97,opacity:0},{y:0,scale:1,opacity:1,duration:.45,ease:'power3.out',clearProps:NETTOYER});
    const lignes=d.querySelectorAll('.fiche>div>*,.recu-tete~*');
    if(lignes.length)gsap.fromTo(lignes,{y:16,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out',stagger:.04,delay:.12,clearProps:NETTOYER});
  })).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});

  window.ayufAnime={page};
})();
