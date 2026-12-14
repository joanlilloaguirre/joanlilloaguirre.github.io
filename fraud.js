// Auction fraud case study: source-labelled, accessible interactions.
(()=>{
  const signals={
    successive:{name:'Successive outbidding',desc:'Measures repeated self-outbidding behaviour. Strong association with the supplied label is expected in a dataset engineered around suspicious bidding patterns.',negative:0.01665,positive:0.83259},
    ratio:{name:'Bidding ratio',desc:'Represents relative bidding frequency within the auction context. Higher mean values appear among records labelled as shill bids.',negative:0.10177,positive:0.34427},
    winning:{name:'Recorded winning ratio',desc:'The positive class has a higher mean winning-ratio value, despite the accompanying dictionary narrative suggesting the opposite. Its operational meaning needs caution.',negative:0.30824,positive:0.86532},
    tendency:{name:'Bidder tendency',desc:'Encodes concentration of participation among sellers, a potential coordination signal in the original dataset design.',negative:0.12240,positive:0.31098}
  };
  const sg=document.getElementById('fd-signal-panel');
  document.querySelectorAll('[data-signal]').forEach(btn=>btn.addEventListener('click',()=>{
    const v=signals[btn.dataset.signal];
    document.querySelectorAll('[data-signal]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    sg.innerHTML=`<h4>${v.name}</h4><p>${v.desc}</p><div class="fd-bar-row"><span>Normal label (0)</span><div class="fd-bar-track"><div class="fd-bar-fill" style="width:${v.negative*100}%"></div></div><strong>${v.negative.toFixed(3)}</strong></div><div class="fd-bar-row"><span>Shill label (1)</span><div class="fd-bar-track"><div class="fd-bar-fill positive" style="width:${v.positive*100}%"></div></div><strong>${v.positive.toFixed(3)}</strong></div><p class="fd-bar-note">Feature means calculated from the original CSV. The shill label is part of the dataset, not a legal finding of fraud.</p>`;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)sg.style.animation='none';else {sg.style.animation='none';void sg.offsetHeight;sg.style.animation='';}
  }));
  const explanations={
    tn:['1,115 true negatives','These records were labelled normal and the SVM also predicted normal behaviour.'],
    fp:['26 false positives','These records were labelled normal but the SVM flagged them. In a real workflow they would need careful analyst review.'],
    fn:['1 false negative','The model predicted normal for one record labelled as shill bidding. This is a missed positive case in the supplied data.'],
    tp:['123 true positives','The SVM correctly flagged 123 records with a positive label in the dataset. This does not establish misconduct outside the dataset.']
  };
  const readout=document.querySelector('.fd-matrix-note');
  document.querySelectorAll('[data-outcome]').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('[data-outcome]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    const v=explanations[btn.dataset.outcome];readout.innerHTML=`<strong>${v[0]}</strong><p>${v[1]}</p>`;
  }));
  const clusters={a:'<strong>Cluster 0:</strong> All 1,769 records were labelled normal (Class 0); none carried the shill-bidding label (Class 1). The group reflects similarity in behaviour, not proof of innocence.',b:'<strong>Cluster 1:</strong> 671 of 2,645 records (25.37%) were already labelled as shill bidding (Class 1); the other 1,974 were labelled normal (Class 0). This shows where existing labels are concentrated, not a new fraud diagnosis.',c:'<strong>Cluster 2:</strong> Four of 1,907 records (0.21%) were already labelled as shill bidding (Class 1); the remaining 1,903 were labelled normal (Class 0). Cluster membership alone does not establish intent.'};
  const cr=document.getElementById('fd-cluster-description');
  document.querySelectorAll('[data-cluster]').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('[data-cluster]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));cr.innerHTML=clusters[btn.dataset.cluster];
  }));
  // Model-method comparison, qualitative and source-grounded.
  const methodPanel=document.getElementById('fd-algo-panel');
  const methodFigures={
    svm:{name:'Linear Support Vector Machine',desc:'A supervised classifier seeking a separating margin between labelled observations. The two recorded inputs are winning ratio (share of auctions won) and successive outbidding (repeatedly raising the bidder’s own leading bid). The original SVM fits its standardisation on the training partition.',note:'Conceptual margin diagram, not fitted coordinates.',svg:'<svg viewBox="0 0 300 145"><g fill="#d78950"><circle cx="48" cy="43" r="8"/><circle cx="91" cy="25" r="8"/><circle cx="128" cy="50" r="8"/><circle cx="73" cy="78" r="8"/></g><g fill="#2a7f86"><circle cx="185" cy="110" r="8"/><circle cx="218" cy="84" r="8"/><circle cx="261" cy="111" r="8"/><circle cx="238" cy="53" r="8"/></g><path d="M128 130L180 10" stroke="#153f3d" stroke-width="3"/><path d="M109 130L161 10M147 130L199 10" stroke="#96b5ae" stroke-width="1.5" stroke-dasharray="6 5"/></svg>'},
    forest:{name:'Random Forest Classifier',desc:'An ensemble combines predictions from several decision trees. The original two-feature experiment used ten trees and compared its results with the linear SVM on the same held-out observations.',note:'Conceptual tree ensemble; does not show the actual trained trees.',svg:'<svg viewBox="0 0 300 145"><g stroke="#38746d" stroke-width="3" fill="none"><path d="M45 25L20 65M45 25L70 65M20 65L9 99M20 65L31 99M70 65L59 99M70 65L81 99"/><path d="M150 25L125 65M150 25L175 65M125 65L114 99M125 65L136 99M175 65L164 99M175 65L186 99"/><path d="M255 25L230 65M255 25L280 65M230 65L219 99M230 65L241 99M280 65L269 99M280 65L291 99"/></g><g fill="#e6a26b"><circle cx="45" cy="25" r="8"/><circle cx="150" cy="25" r="8"/><circle cx="255" cy="25" r="8"/></g><g fill="#2c8280"><circle cx="20" cy="65" r="7"/><circle cx="70" cy="65" r="7"/><circle cx="125" cy="65" r="7"/><circle cx="175" cy="65" r="7"/><circle cx="230" cy="65" r="7"/><circle cx="280" cy="65" r="7"/></g><path d="M80 119L150 137L220 119" stroke="#e6a26b" stroke-width="4" fill="none"/></svg>'}
  };
  document.querySelectorAll('[data-algo]').forEach(btn=>btn.addEventListener('click',()=>{
    const v=methodFigures[btn.dataset.algo];document.querySelectorAll('[data-algo]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    if(methodPanel){methodPanel.innerHTML='<div class="fd-algo-art" aria-hidden="true">'+v.svg+'</div><div><strong>'+v.name+'</strong><p>'+v.desc+'</p><small>'+v.note+'</small></div>';}
  }));
  // Verified original CSV means, grouped by duration. No fitted or synthetic observations.
  const priceSeries={starting:[48.49,44.21,53.26,43.32,54.51,51.24,50.25,43.57,49.87,62.82,50.10,50.69,50.65,48.90],final:[54.85,51.27,63.68,57.14,67.78,66.27,66.34,61.95,69.81,83.72,71.66,75.14,77.57,73.96]};
  const chart=document.getElementById('fd-price-chart');
  const pricePoints=document.getElementById('fd-price-points');
  const startLine=document.getElementById('fd-price-start-line');
  const finalLine=document.getElementById('fd-price-final-line');
  const between=document.getElementById('fd-price-between');
  const priceInfo=document.getElementById('fd-price-info');
  const x=i=>54+i*(614/13);
  const y=v=>198-((v-30)/60)*165;
  const line=values=>values.map((v,i)=>(i?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2)).join(' ');
  const updatePrices=(mode)=>{
    if(!startLine||!finalLine||!pricePoints||!between)return;
    startLine.setAttribute('d',line(priceSeries.starting));
    finalLine.setAttribute('d',line(priceSeries.final));
    const shownStart=mode!=='final',shownFinal=mode!=='starting';
    startLine.style.opacity=shownStart?'1':'.1';
    finalLine.style.opacity=shownFinal?'1':'.1';
    const area='M'+priceSeries.final.map((v,i)=>x(i).toFixed(2)+' '+y(v).toFixed(2)).join(' L')+' L'+priceSeries.starting.map((v,i)=>x(13-i).toFixed(2)+' '+y(priceSeries.starting[13-i]).toFixed(2)).join(' L')+' Z';
    between.setAttribute('d',area);
    between.style.opacity=mode==='both'?'1':'0';
    pricePoints.innerHTML=['final','starting'].map(k=>priceSeries[k].map((v,i)=>{
      const visible=(mode==='both'||mode===k);
      const other=priceSeries[k==='final'?'starting':'final'][i];
      const diff=priceSeries.final[i]-priceSeries.starting[i];
      return '<circle class="fd-price-point" cx="'+x(i).toFixed(2)+'" cy="'+y(v).toFixed(2)+'" r="3.5" fill="'+(k==='final'?'#d17a49':'#198782')+'" opacity="'+(visible?'1':'.06')+'"><title>'+ (i+1)+' day'+(i?'s':'')+': mean '+(k==='final'?'final':'starting')+' $'+v.toFixed(2)+'; other mean $'+other.toFixed(2)+'; gap $'+diff.toFixed(2)+'</title></circle>';
    }).join('')).join('');
    chart?.setAttribute('aria-label',(mode==='both'?'Starting and final':mode==='final'?'Final':'Starting')+' recorded mean prices by duration, 1 to 14 days');
    if(priceInfo)priceInfo.textContent=mode==='both'?'Both recorded series are shown together; the shaded gap illustrates the difference in their duration-group means.':mode==='final'?'Final auction prices are shown in orange. The pale teal line is the starting-price reference.':'Starting auction prices are shown in teal. The pale orange line is the final-price reference.';
  };
  updatePrices('both');
  document.querySelectorAll('[data-price-series]').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('[data-price-series]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    updatePrices(btn.dataset.priceSeries);
  }));
  const regressors={linear:{name:'Linear Regression',rmse:'$9.92',r2:'0.90',desc:'The interpretable linear baseline had the lowest error in this recorded test. Flexibility did not improve the result here.'},tree:{name:'Decision Tree Regressor',rmse:'$15.91',r2:'0.75',desc:'The single tree captured non-linear rules but performed worse on the saved test split; tree complexity can be sensitive to training data.'},forest:{name:'Random Forest Regressor',rmse:'$11.02',r2:'0.88',desc:'Averaging multiple trees improved on the single tree, but did not outperform the linear benchmark on this dataset.'},knn:{name:'K-Nearest Neighbours',rmse:'$12.13',r2:'0.85',desc:'Using nearby observations offered an alternative to global linear fitting, with higher recorded test error.'}};
  const regPanel=document.getElementById('fd-regression-panel');
  document.querySelectorAll('[data-regressor]').forEach(btn=>btn.addEventListener('click',()=>{const v=regressors[btn.dataset.regressor];document.querySelectorAll('[data-regressor]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    if(regPanel)regPanel.innerHTML='<div class="fd-regression-metrics"><div><span>Test RMSE</span><strong>'+v.rmse+'</strong><small>Lower error is better</small></div><div><span>Test R²</span><strong>'+v.r2+'</strong><small>Higher explained variation</small></div></div><div><strong>'+v.name+'</strong><p>'+v.desc+'</p></div>';
  }));

})();


/* Original notebook pair plots: switch without refetching; enlarge visible image. */
(() => {
  const select = key => {
    document.querySelectorAll('[data-pairplot]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.pairplot===key)));
    document.querySelectorAll('[data-pair-image]').forEach(img => {img.hidden=img.dataset.pairImage!==key;});
  };
  document.querySelectorAll('[data-pairplot]').forEach(button=>button.addEventListener('click',()=>select(button.dataset.pairplot)));
  const lightbox=document.querySelector('#fd-original-lightbox');
  const preview=document.querySelector('.fd-zoom-trigger');
  if(lightbox&&preview){
    const expanded=lightbox.querySelector('img');
    preview.addEventListener('click',()=>{
      const img=preview.querySelector('[data-pair-image]:not([hidden])');
      if(!img)return;
      expanded.src=img.src; expanded.alt=img.alt;
      if(typeof lightbox.showModal==='function')lightbox.showModal(); else lightbox.setAttribute('open','');
    });
    lightbox.querySelector('.fd-lightbox-close')?.addEventListener('click',()=>lightbox.close());
    lightbox.addEventListener('click',event=>{if(event.target===lightbox)lightbox.close();});
  }
})();

/* Compact chapter menu: open on wide screens, collapsible on mobile. */
(() => {
  const details=document.querySelector('.fd-toc-details');
  if(!details)return;
  const mq=window.matchMedia('(max-width:52rem)');
  const apply=()=>{details.open=!mq.matches;};
  apply();
  mq.addEventListener?.('change',apply);
})();

/* Source page navigation: sticky-header-aware, scroll-tracked, repeatable. */
(() => {
  const toc=document.querySelector('.fd-toc-details .ax-toc');
  if(!toc)return;
  const entries=[...toc.querySelectorAll('a[href^="#"]')].map(link=>({link,section:document.getElementById(link.getAttribute('href').slice(1))})).filter(v=>v.section);
  const details=document.querySelector('.fd-toc-details');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=window.matchMedia('(max-width:52rem)');
  const header=document.querySelector('body > header');
  const headerHeight=()=>header&&getComputedStyle(header).position==='sticky'?header.getBoundingClientRect().height:0;
  const visit=(section,hash,replace=false)=>{
    if(narrow.matches&&details)details.open=false;
    const top=Math.max(0,window.scrollY+section.getBoundingClientRect().top-headerHeight()-(headerHeight()?32:20));
    if(hash&&window.location.hash!==hash){
      if(replace)history.replaceState(history.state,'',hash);else history.pushState(history.state,'',hash);
    }
    window.scrollTo({top,behavior:reduced.matches?'auto':'smooth'});
  };
  let raf=0;
  const onScroll=()=>{
    raf=0;
    const threshold=headerHeight()+125;
    let selected=null;
    entries.forEach(({link,section})=>{if(section.getBoundingClientRect().top<=threshold)selected=link;});
    entries.forEach(({link})=>{
      if(link===selected)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
    });
  };
  const update=()=>{if(!raf)raf=requestAnimationFrame(onScroll)};
  for(const {link,section} of entries)link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();visit(section,link.getAttribute('href'));update();
  });
  document.querySelectorAll('.fd-two-track a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const section=document.getElementById(link.getAttribute('href').slice(1));if(!section)return;
    event.preventDefault();visit(section,link.getAttribute('href'));update();
  }));
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update,{passive:true});
  window.addEventListener('popstate',()=>{
    const section=document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if(section)visit(section,null);else if(!window.location.hash)window.scrollTo({top:0,behavior:'auto'});
    update();
  });
  update();
})();
