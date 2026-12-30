(() => {
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const style=el('style');
  style.textContent=`
    .ayuf-dialog{border:0;border-radius:12px;padding:0;width:min(720px,94vw);max-height:92vh;color:#16344b;background:#fff;box-shadow:0 20px 80px #00162766}
    .ayuf-dialog::backdrop{background:#051b31bb}.ayuf-dialog-inner{padding:24px}
    .ayuf-dialog h2{font-size:clamp(24px,4vw,36px);margin:8px 0 16px}
    .ayuf-dialog img{width:100%;max-height:320px;object-fit:contain;background:#eef3f6;border-radius:6px}
    .ayuf-dialog .dialog-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
    .ayuf-dialog .dialog-close{float:right;background:#e8eff4;color:#17354d;border:0;border-radius:50%;width:36px;height:36px;cursor:pointer}
    .ayuf-dialog dl{display:grid;grid-template-columns:minmax(95px,1fr) 2fr;gap:8px 14px;overflow-wrap:anywhere}
    .ayuf-dialog dt{font-weight:700}.ayuf-dialog dd{margin:0;white-space:pre-wrap}
    .product .product-info-link{margin-top:10px;background:transparent;border:1px solid #aac0cf;color:#143c58;border-radius:4px;padding:8px 10px;cursor:pointer}
    .product img,.model-card{cursor:pointer}
    .ayuf-dialog.large{width:min(980px,94vw)}
    .fiche{display:grid;grid-template-columns:1fr 1.1fr;gap:28px;align-items:start}
    .fiche-vues{display:flex;gap:8px;margin-top:10px}.fiche-vues button{padding:0;border:1px solid #dce3e7;background:#fff;width:72px;height:72px;border-radius:6px;cursor:pointer;overflow:hidden}.ayuf-dialog .fiche-vues img{width:100%;height:100%;object-fit:cover}.ayuf-dialog .fiche-visuel>img{max-height:440px;height:400px;background:#fff;border:1px solid #dce3e7}
    .fiche p{margin:0 0 14px;line-height:1.6}.fiche h3{font-size:17px;margin:20px 0 10px}
    .ayuf-dialog .fiche-prix{font-size:26px;font-weight:700;color:#0a2373;margin:0}.fiche-euros,.fiche-note{font-size:13px;color:#536875}
    .fiche dl{margin:0 0 14px;gap:0;grid-template-columns:minmax(110px,.8fr) 1.6fr}.fiche dt,.fiche dd{padding:9px 0;border-top:1px solid #dce3e7}
      .ayuf-dialog-inner{position:relative}.recu .dialog-close{position:absolute;right:16px;top:16px;z-index:2;float:none}
    .recu-tete{display:flex;gap:18px;align-items:center;background:#0a2373;color:#fff;padding:22px 24px;margin:-24px -24px 22px}
    .ayuf-dialog .recu-tete img{width:52px;max-height:66px;background:none;border-radius:0}
    .ayuf-dialog .recu-tete h2{margin:0;color:#fff;font-size:26px}.recu-tete p{margin:3px 0 0;color:#d5e2f5;font-size:14px}
    .ayuf-dialog .recu-tete+*{clear:both}
    .recu h3{font-size:15px;color:#0a2373;margin:22px 0 8px;padding-bottom:7px;border-bottom:2px solid #0a2373}
    .recu dl{margin:0;font-size:15px}
    .recu table{width:100%;border-collapse:collapse;font-size:14px}.recu th{text-align:left;background:#eef3f8;font-size:12px}
    .recu th,.recu td{padding:9px 8px;border-bottom:1px solid #dce3e7;vertical-align:top}.recu .n{text-align:right;white-space:nowrap}
    .recu tfoot td{font-weight:700;font-size:16px;border-bottom:0}.recu-note{font-size:13px;color:#536875;margin:16px 0 0}
    @media(max-width:740px){.fiche{grid-template-columns:1fr;gap:16px}.ayuf-dialog .fiche-visuel>img{height:240px}.recu .pu{display:none}.ayuf-dialog-inner{padding:18px}.recu-tete{margin:-18px -18px 18px;padding:18px}.ayuf-dialog .recu-tete h2{font-size:21px;padding-right:30px}}
  `;
  document.head.appendChild(style);
  function dialog(){
    const d=el('dialog',null,'ayuf-dialog'),inner=el('div',null,'ayuf-dialog-inner');
    const close=el('button','✕','dialog-close');close.type='button';close.setAttribute('aria-label','Fermer');
    close.onclick=()=>d.close();inner.append(close);d.append(inner);document.body.append(d);
    d.addEventListener('click',e=>{if(e.target===d)d.close()});
    return {d,inner,close};
  }
  const product=dialog(),receipt=dialog();product.d.classList.add('large');receipt.d.classList.add('recu');
  function rows(entries){
    const dl=el('dl');for(const [label,value] of entries){if(value){dl.append(el('dt',label),el('dd',value))}}return dl;
  }
  // Lit le tarif affiché sur une carte : « 15.000 FCFA / m² ».
  function tarif(card){
    const brut=card?.querySelector('.price')?.textContent.replace(/\s+/g,' ').trim()||'';
    const m=brut.match(/([\d.\s]+)FCFA(?:\s*\/\s*([^\s≈]+))?/);
    const montant=m?Number(m[1].replace(/\D/g,'')):0,unite=m?.[2]||'';
    return {montant,unite,texte:montant?fcfa(montant)+(unite?' / '+unite:''):'Sur devis',euros:(brut.match(/≈.*€/)||[''])[0]};
  }
  function fcfa(n){return String(n).replace(/\B(?=(\d{3})+$)/g,' ')+' FCFA'}
  window.ayufTarif=tarif;
  function productView(card){
    const image=card.querySelector('img'),name=card.querySelector('h3,.product-body h3')?.textContent||card.querySelector('span')?.textContent||image?.alt;
    if(!image||!name)return;
    const body=product.inner;body.replaceChildren(product.close);
    body.append(el('h2',name));
    const add=card.querySelector('.add-cart');
    const fiche=add?window.ayufProduits?.[Number(card.dataset.order)]:null;
    const photo=el('img');photo.src=fiche?.i?.[0]||image.currentSrc||image.src;photo.alt=name;
    photo.onerror=()=>{photo.onerror=null;photo.src=image.currentSrc||image.src};
    const group=card.dataset.group!=null?window.productGalleryGroups?.[card.dataset.group]:null;
    const layout=el('div',null,'fiche'),infos=el('div');
    const visuel=el('div',null,'fiche-visuel');visuel.append(photo);
    if(fiche?.i?.length>1){
      const vues=el('div',null,'fiche-vues');
      fiche.i.forEach((src,i)=>{const b=el('button'),m=el('img');b.type='button';b.setAttribute('aria-label',`Photo ${i+1} de ${name}`);m.src=src;m.alt='';b.append(m);b.onclick=()=>{photo.src=src};vues.append(b)});
      visuel.append(vues);
    }
    layout.append(visuel,infos);body.append(layout);
    if(add){const t=tarif(card);infos.append(el('p',t.texte,'fiche-prix'));if(t.euros)infos.append(el('p',t.euros,'fiche-euros'))}
    const texte=fiche?.d||group?.note;if(texte)infos.append(el('p',texte));
    infos.append(el('h3','Caractéristiques'));
    infos.append(rows([
      ['Catégorie',card.querySelector('.meta')?.textContent.split(' · ')[0].trim()],
      ['Offre',add?.dataset.kind||card.querySelector('.badge')?.textContent.trim()],
      ...(fiche?.s||[])
    ]));
    infos.append(el('p','Disponibilité à confirmer sur devis.','fiche-note'));
    const actions=el('div',null,'dialog-actions'),cta=el('button',add?'Ajouter au panier':'Préparer un devis','btn');
    cta.type='button';cta.onclick=()=>{
      product.d.close();
      if(add){add.click()}else{
        showPage('devis');document.getElementById('need').value='Plusieurs besoins / accompagnement complet';
        const detail=document.getElementById('detail');detail.value='Produit souhaité : '+name;detail.focus();
      }
    };actions.append(cta);infos.append(actions);product.d.showModal();product.d.scrollTop=0;
  }
  document.querySelectorAll('#shop-products .product').forEach(card=>{
    const b=el('button','Voir les caractéristiques','product-info-link');b.type='button';
    card.querySelector('.product-body')?.append(b);
  });
  // Le clic sur une fiche catalogue ouvre ses caractéristiques.
  document.addEventListener('click',e=>{
    const card=e.target.closest('.product,.model-card');
    if(!card||e.target.closest('.add-cart')||e.target.closest('.ayuf-dialog'))return;
    e.preventDefault();e.stopImmediatePropagation();productView(card);
  },true);
  document.addEventListener('keydown',e=>{
    const card=e.target.closest('.model-card');
    if(card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();productView(card)}
  },true);
  const AYUF={nom:'AYUF Holding',adresse:'Cocody Riviera Faya, Abidjan, Côte d’Ivoire',tel:'+225 27 22 47 05 05',mail:'secretariat@ayuf-holding.com'};
  const NOTE='Ce reçu confirme le contenu de votre demande de devis. Il ne vaut ni facture ni preuve de paiement. Les montants sont indicatifs : la durée, la livraison et le montage sont chiffrés dans le devis.';
  // Le logo devient un JPEG pour le PDF. En ouverture locale, le navigateur peut le refuser : le PDF sort alors sans logo.
  const logo=new Image();logo.src='logo-ayuf-white-officiel.png';
  function logoJpeg(){
    try{const c=document.createElement('canvas');c.width=252;c.height=318;const x=c.getContext('2d');x.fillStyle='#0a2373';x.fillRect(0,0,252,318);x.drawImage(logo,0,0,252,318);return atob(c.toDataURL('image/jpeg',.92).split(',')[1])}catch(_){return null}
  }
  function pdfReceipt(r){
    const W=595,M=44,mesure=document.createElement('canvas').getContext('2d');
    const win={'’':146,'‘':145,'–':150,'—':151,'œ':156,'Œ':140,'€':128,'•':149,'…':133};
    const code=t=>[...String(t).replace(/[\u202f\u00a0]/g,' ')].map(c=>{const n=win[c]||c.charCodeAt(0);if(n>255)return '?';return n>126||n<32||'\\()'.includes(c)?'\\'+n.toString(8).padStart(3,'0'):c}).join('');
    const large=(t,s,b)=>{mesure.font=(b?'bold ':'')+s+'px Helvetica, Arial, sans-serif';return mesure.measureText(t).width};
    const coupe=(t,s,b,w)=>{const out=[];for(const l of String(t).split('\n')){let c='';for(let m of l.split(/\s+/)){while(large(m,s,b)>w){let k=m.length-1;while(k>1&&large(m.slice(0,k),s,b)>w)k--;if(c){out.push(c);c=''}out.push(m.slice(0,k));m=m.slice(k)}if(c&&large(c+' '+m,s,b)>w){out.push(c);c=m}else c=c?c+' '+m:m}out.push(c)}return out};
    const pages=[];let p,y;
    const texte=(t,x,yy,s=10,b=false,rgb='0.09 0.2 0.29')=>p.push(`${rgb} rg BT /${b?'F2':'F1'} ${s} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${code(t)}) Tj ET`);
    const droite=(t,x,yy,s,b)=>texte(t,x-large(t,s,b),yy,s,b);
    const bloc=(x,yy,w,h,rgb)=>p.push(`${rgb} rg ${x} ${yy} ${w} ${h} re f`);
    const page=()=>{p=[];pages.push(p);y=798};
    const place=h=>{if(y-h<70)page()};
    const titre=t=>{place(50);y-=14;texte(t,M,y,12,true,'0.04 0.14 0.45');y-=7;bloc(M,y,W-2*M,1.2,'0.04 0.14 0.45');y-=17};
    const ligne=(k,v)=>{const l=coupe(v,10,false,W-2*M-150);l.forEach((t,i)=>{place(15);if(!i)texte(k,M,y,10,true);texte(t,M+150,y);y-=15})};
    page();const jpg=logoJpeg();
    bloc(0,742,W,100,'0.04 0.14 0.45');const tx=jpg?M+64:M;
    if(jpg)p.push(`q 50 0 0 63 ${M} 760 cm /Im1 Do Q`);
    texte('Reçu de demande de devis',tx,800,19,true,'1 1 1');texte(`${r.ref}  ·  ${r.date}`,tx,781,10,false,'1 1 1');texte(`${AYUF.nom}  ·  ${AYUF.adresse}`,tx,766,9,false,'1 1 1');
    y=726;titre('Vos coordonnées');r.client.forEach(([k,v])=>ligne(k,v));
    titre('Votre projet');r.projet.forEach(([k,v])=>ligne(k,v));
    if(r.articles.length){
      const X=[M+6,330,440,W-M-6];
      const tete=()=>{bloc(M,y-6,W-2*M,20,'0.93 0.95 0.97');texte('Article',X[0],y,9,true);droite('Prix unitaire',X[1]+58,y,9,true);droite('Quantité',X[2],y,9,true);droite('Total indicatif',X[3],y,9,true);y-=22};
      titre('Articles demandés');tete();
      for(const a of r.articles){const l=coupe(a.nom+' ('+a.offre.toLowerCase()+')',10,false,225);if(y-l.length*13<76){page();tete()}
        droite(a.pu,X[1]+58,y,10);droite(String(a.qty),X[2],y,10);droite(a.total,X[3],y,10);l.forEach(t=>{texte(t,X[0],y);y-=13});bloc(M,y+4,W-2*M,.5,'0.86 0.89 0.91');y-=10}
      place(24);texte('Total indicatif',X[0],y,12,true);droite(r.total,X[3],y,12,true);y-=18;
    }
    y-=8;coupe(NOTE,9,false,W-2*M).forEach(t=>{place(12);texte(t,M,y,9,false,'0.33 0.41 0.46');y-=12});
    pages.forEach((q,i)=>{p=q;bloc(M,52,W-2*M,.5,'0.86 0.89 0.91');texte(`${AYUF.tel}  ·  ${AYUF.mail}`,M,38,9);droite(`Page ${i+1} / ${pages.length}`,W-M,38,9)});
    const objs=['','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
    if(jpg)objs.push(`<< /Type /XObject /Subtype /Image /Width 252 /Height 318 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`);
    const ids=[];
    for(const q of pages){const st=q.join('\n');ids.push(objs.length+1);objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${jpg?' /XObject << /Im1 5 0 R >>':''} >> /Contents ${objs.length+2} 0 R >>`);objs.push(`<< /Length ${st.length} >>\nstream\n${st}\nendstream`)}
    objs[0]='<< /Type /Catalog /Pages 2 0 R >>';objs[1]=`<< /Type /Pages /Kids [${ids.map(i=>i+' 0 R').join(' ')}] /Count ${ids.length} >>`;
    let pdf='%PDF-1.4\n';const off=[];objs.forEach((o,i)=>{off.push(pdf.length);pdf+=`${i+1} 0 obj\n${o}\nendobj\n`});
    const start=pdf.length;pdf+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`;
    return new Blob([Uint8Array.from(pdf,c=>c.charCodeAt(0))],{type:'application/pdf'});
  }
  document.getElementById('quote-form')?.addEventListener('submit',e=>{
    e.preventDefault();
    const value=id=>document.getElementById(id)?.value.trim()||'';
    const plein=l=>l.filter(x=>x[1]);
    const articles=cart.map(x=>({nom:x.name,offre:x.kind,qty:x.qty,pu:x.montant?fcfa(x.montant)+(x.unite?' / '+x.unite:''):'Sur devis',total:x.montant?fcfa(x.montant*x.qty):'Sur devis',n:(x.montant||0)*x.qty}));
    const r={
      ref:'AYUF-'+Date.now().toString(36).toUpperCase(),
      date:new Date().toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'}),
      client:plein([['Nom / organisation',value('name')],['Téléphone',value('phone')],['E-mail',value('email')]]),
      projet:plein([['Besoin',value('need')],['Location ou achat',value('mode')],['Type de projet',value('event')==='Autre'?value('event-other'):value('event')],['Date ou période',value('date')],['Ville et lieu',value('place')],['Surface ou capacité',value('area')],['Votre besoin',value('detail').split('Sélection boutique :')[0].trim()],['Document à joindre',document.querySelector('#quote-form input[type=file]')?.files[0]?.name]]),
      articles,total:fcfa(articles.reduce((n,a)=>n+a.n,0))+(articles.some(a=>!a.n)?' + articles sur devis':'')
    };
    const tete=el('div',null,'recu-tete'),img=el('img'),t=el('div');img.src=logo.src;img.alt='AYUF Holding';
    t.append(el('h2','Reçu de demande de devis'),el('p',r.ref+' · '+r.date));tete.append(img,t);
    const body=receipt.inner;body.replaceChildren(receipt.close,tete,el('p','Vérifiez votre demande, téléchargez votre reçu, puis envoyez le message préparé dans votre messagerie.'));
    body.append(el('h3','Vos coordonnées'),rows(r.client),el('h3','Votre projet'),rows(r.projet));
    if(articles.length){
      const table=el('table'),h=el('tr'),tb=el('tbody'),th=el('thead'),tf=el('tfoot');
      [['Article',''],['Prix unitaire','n pu'],['Qté','n'],['Total indicatif','n']].forEach(([x,c])=>h.append(el('th',x,c)));th.append(h);
      articles.forEach(a=>{const l=el('tr');l.append(el('td',a.nom+' ('+a.offre.toLowerCase()+')'),el('td',a.pu,'n pu'),el('td',a.qty,'n'),el('td',a.total,'n'));tb.append(l)});
      const f=el('tr');f.append(el('td','Total indicatif'),el('td','','pu'),el('td',''),el('td',r.total,'n'));tf.append(f);
      table.append(th,tb,tf);body.append(el('h3','Articles demandés'),table);
    }
    body.append(el('p',NOTE,'recu-note'));
    const texte=['Reçu de demande de devis '+r.ref,r.date,'',...r.client.concat(r.projet).map(([k,v])=>k+' : '+v),...(articles.length?['','Articles demandés',...articles.map(a=>`- ${a.nom} (${a.offre.toLowerCase()}) : ${a.qty} × ${a.pu} = ${a.total}`),'Total indicatif : '+r.total]:[]),'',NOTE].join('\n');
    const actions=el('div',null,'dialog-actions'),download=el('button','Télécharger le reçu (PDF)','btn'),mail=el('a','Ouvrir la messagerie','btn line');
    download.type='button';download.onclick=()=>{const url=URL.createObjectURL(pdfReceipt(r)),a=el('a');a.href=url;a.download='Recu-'+r.ref+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
    mail.href='mailto:'+AYUF.mail+'?cc='+encodeURIComponent(value('email'))+'&subject='+encodeURIComponent('Demande de devis '+r.ref)+'&body='+encodeURIComponent(texte+'\n\nMerci de joindre les documents utiles à cet e-mail.');
    actions.append(download,mail);body.append(actions);receipt.d.showModal();receipt.d.scrollTop=0;
  });
})();
