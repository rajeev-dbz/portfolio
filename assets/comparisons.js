function comparisonSafe(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function formatMathCore(value){
 let s=comparisonSafe(value);
 for(let i=0;i<3&&s.includes('_{');i++)s=s.replace(/_{([^{}]+)}/g,'<sub>$1</sub>');
 for(let i=0;i<3&&s.includes('^{');i++)s=s.replace(/\^{([^{}]+)}/g,'<sup>$1</sup>');
 return s;
}
function formatInlineMath(value){
 let s=formatMathCore(value);
 s=s.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>');
 s=s.replace(/`([^`\n]+)`/g,'<code class="inline-file">$1</code>');
 const fileRe=/(^|[\s(\[—–,:;])((?:[A-Za-z0-9_./-]+\/)?(?:Dockerfile|[A-Za-z0-9_][A-Za-z0-9_./{},-]*\.(?:py|joblib|csv|json|ya?ml|md|pdf|pt|npz|png|webp|gif|stl|step|geo|msh|jsonl|tex|sh|sbatch|log|txt|js|css|html|mph)))(?=$|[\s)\],;:!?.<])/g;
 s=s.split(/(<code class="inline-file">.*?<\/code>)/g).map((seg,i)=>i%2?seg:seg.replace(fileRe,'$1<code class="inline-file">$2</code>')).join('');
 return s;
}
function formatMathExpr(value){
 return String(value??'').split(/;\s+/).map(part=>part.trim()).filter(Boolean).map(part=>{
  let s=formatMathCore(part);
  for(let i=0;i<5&&(s.includes('\\frac{')||s.includes('\\sqrt{'));i++){
   s=s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'<span class="math-frac"><span class="math-num">$1</span><span class="math-den">$2</span></span>');
   s=s.replace(/\\sqrt\{([^{}]+)\}/g,'<span class="math-sqrt"><span class="math-rad">√</span><span class="math-radicand">$1</span></span>');
  }
  s=s.replace(/([A-Za-zΔστρμλε])_([A-Za-z0-9,]+)/g,'$1<sub>$2</sub>');
  s=s.replace(/ - /g,' − ');
  return `<div class="math-line">${s}</div>`;
 }).join('');
}
// Optional table.section places a table directly under the image section with the same title.
function comparisonArticles(tables,prefix){
 const safe=comparisonSafe,im=formatInlineMath;
 return tables.map((table,index)=>`<article class="comparison-block"><h3 id="${prefix}-${index}">${safe(t(table.title))}</h3><p class="comparison-context">${im(t(table.context))}</p>${table.explanation?`<p class="comparison-explanation">${im(t(table.explanation))}</p>`:''}<div class="comparison-scroll" role="region" aria-labelledby="${prefix}-${index}" tabindex="0"><table><thead><tr>${table.columns.map(column=>`<th scope="col">${im(t(column))}</th>`).join('')}</tr></thead><tbody>${table.rows.map((row,i)=>`<tr class="${i===table.referenceRow?'comparison-reference':''}">${row.map((cell,j)=>j===0?`<th scope="row">${im(t(String(cell)))}${i===table.referenceRow?`<small>${t('Reference case')}</small>`:''}</th>`:`<td>${im(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${table.formula?`<div class="image-formula comparison-formula"><strong>${t('Related formula')}</strong><div class="math-expr">${formatMathExpr(table.formula)}</div>${table.formulaSymbols?`<p>${im(table.formulaSymbols)}</p>`:''}</div>`:''}<p class="comparison-insight">${im(t(table.insight))}</p><small class="comparison-source">${t('Source')}: ${im(table.source)}</small></article>`).join('');
}
function renderComparisons(project){
 const tables=project.comparisons;if(!Array.isArray(tables)||!tables.length)return '';
 return `<section class="result-comparisons"><h2>${t(project.resultsFirst?'Results in numbers':'Compared results')}</h2><p class="comparison-intro">${comparisonSafe(t(project.comparisonIntro || 'Temperature values are device-surrogate body maxima, not validated junction temperatures.'))}</p>${comparisonArticles(tables,'comparison')}</section>`;
}
