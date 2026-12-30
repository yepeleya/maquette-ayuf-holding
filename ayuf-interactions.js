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
  `;
  document.head.appendChild(style);
  function dialog(){
    const d=el('dialog',null,'ayuf-dialog'),inner=el('div',null,'ayuf-dialog-inner');
    const close=el('button','✕','dialog-close');close.type='button';close.setAttribute('aria-label','Fermer');
    close.onclick=()=>d.close();inner.append(close);d.append(inner);document.body.append(d);
    d.addEventListener('click',e=>{if(e.target===d)d.close()});
    return {d,inner,close};
  }
  const product=dialog(),receipt=dialog();
  function rows(entries){
    const dl=el('dl');for(const [label,value] of entries){if(value){dl.append(el('dt',label),el('dd',value))}}return dl;
  }
  function productView(card){
    const image=card.querySelector('img'),name=card.querySelector('h3,.product-body h3')?.textContent||card.querySelector('span')?.textContent||image?.alt;
    if(!image||!name)return;
    const body=product.inner;body.replaceChildren(product.close);
    body.append(el('h2',name));
    const photo=el('img');photo.src=image.currentSrc||image.src;photo.alt=name;body.append(photo);
    const add=card.querySelector('.add-cart');
    const group=card.dataset.group!=null?window.productGalleryGroups?.[card.dataset.group]:null;
    const price=card.querySelector('.price')?.textContent.trim().replace(/\s+/g,' ');
    body.append(rows([
      ['Catégorie',card.querySelector('.meta')?.textContent.trim()],
      ['Modalité',add?.dataset.kind||card.querySelector('.badge')?.textContent.trim()],
      ['Tarif indicatif',price],
      ['Précisions',group?.note||'Disponibilité et caractéristiques complémentaires à confirmer sur devis.']
    ]));
    const actions=el('div',null,'dialog-actions'),cta=el('button',add?'Ajouter au panier':'Préparer un devis','btn');
    cta.type='button';cta.onclick=()=>{
      product.d.close();
      if(add){add.click()}else{
        showPage('devis');document.getElementById('need').value='Plusieurs besoins / accompagnement complet';
        const detail=document.getElementById('detail');detail.value='Produit souhaité : '+name;detail.focus();
      }
    };actions.append(cta);body.append(actions);product.d.showModal();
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
  function pdfReceipt(lines){
    // PDF autonome avec police standard et encodage WinAnsi.
    const clean=s=>String(s).replace(/[’‘]/g,"'").replace(/[–—]/g,'-').replace(/œ/g,'oe').replace(/Œ/g,'OE').replace(/[^\x20-\xFF]/g,'?');
    const escape=s=>[...clean(s)].map(c=>{const n=c.charCodeAt(0);return n>126?'\\'+n.toString(8).padStart(3,'0'):['\\','(',')'].includes(c)?'\\'+c:c}).join('');
    const wrapped=[];
    for(const line of lines){
      let current='';
      for(const word of clean(line).split(/\s+/)){
        if(current&&(current.length+word.length>82)){wrapped.push(current);current=''}
        current+=(current?' ':'')+word;
      }
      wrapped.push(current);
    }
    const chunks=[];for(let i=0;i<wrapped.length;i+=45)chunks.push(wrapped.slice(i,i+45));
    const objs=['','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
    const pageIds=[];
    for(const chunk of chunks){
      const pageId=objs.length+1,streamId=pageId+1;pageIds.push(pageId);
      const stream='BT /F1 11 Tf 15 TL 48 790 Td\n'+chunk.map((line,i)=>(i?'T* ':'')+'('+escape(line)+') Tj').join('\n')+'\nET';
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents '+streamId+' 0 R >>');
      objs.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream');
    }
    objs[0]='<< /Type /Catalog /Pages 2 0 R >>';
    objs[1]='<< /Type /Pages /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] /Count '+pageIds.length+' >>';
    let pdf='%PDF-1.4\n',offsets=[0];
    objs.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'});
    const start=pdf.length;pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n';
    pdf+=offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('');
    pdf+='trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF';
    return new Blob([pdf],{type:'application/pdf'});
  }
  document.getElementById('quote-form')?.addEventListener('submit',e=>{
    e.preventDefault();
    const value=id=>document.getElementById(id)?.value.trim()||'';
    const ref='AYUF-'+Date.now().toString(36).toUpperCase();
    const date=new Date().toLocaleString('fr-FR');
    const entries=[
      ['Référence',ref],['Date',date],['Nom / organisation',value('name')],['E-mail',value('email')],
      ['Téléphone',value('phone')],['Besoin',value('need')],['Modalité',value('mode')],
      ['Type de projet',value('event')==='Autre'?value('event-other'):value('event')],
      ['Période',value('date')],['Lieu',value('place')],['Surface / capacité',value('area')],
      ['Description',value('detail')],['Pièce jointe',document.querySelector('#quote-form input[type=file]')?.files[0]?.name]
    ];
    const lines=['AYUF HOLDING','Récapitulatif de demande de devis','',...entries.filter(x=>x[1]).map(([k,v])=>k+' : '+v),'','Document de préparation. Aucun paiement effectué. Ce document ne constitue pas une facture ni une confirmation de réception.'];
    const body=receipt.inner;body.replaceChildren(receipt.close,el('h2','Votre reçu de demande'),el('p','Téléchargez votre récapitulatif. Pour transmettre la demande, ouvrez votre messagerie et envoyez le message préparé.'));
    body.append(rows(entries));
    const actions=el('div',null,'dialog-actions'),download=el('button','Télécharger le PDF','btn'),mail=el('a','Ouvrir la messagerie','btn line');
    download.type='button';download.onclick=()=>{const url=URL.createObjectURL(pdfReceipt(lines));const a=el('a');a.href=url;a.download=ref+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
    mail.href='mailto:secretariat@ayuf-holding.com?cc='+encodeURIComponent(value('email'))+'&subject='+encodeURIComponent('Demande de devis '+ref)+'&body='+encodeURIComponent(lines.join('\n')+'\n\nMerci de joindre les documents utiles à cet e-mail.');
    actions.append(download,mail);body.append(actions);receipt.d.showModal();
  });
})();
