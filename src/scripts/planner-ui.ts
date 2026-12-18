import { calculate, defaultProject, PlanError, type Plan, type Project, type Match } from '../lib/planner';
import { track } from '../lib/analytics';
const form = document.querySelector<HTMLFormElement>('#planner-form')!;
const windowsEl = document.querySelector<HTMLElement>('#windows')!;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = (id: string) => $<HTMLInputElement>(id);
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const fmt = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits:3 }).format(Math.abs(n) < 1e-8 ? 0 : n);
let unit: 'cm'|'in' = 'cm';
let count = 1;
let current: Plan | null = null;
let started = false;
const key = 'selvedge-project-v1';
const factor = () => unit === 'in' ? 2.54 : 1;
function measure(n: number) { return `${fmt(n / factor())} ${unit}`; }
function buyMeasure(n: number) { return unit === 'cm' ? `${fmt(n / 100)} m` : `${fmt(n / 91.44)} yd`; }
function field(id: string, label: string, value: number|string, dimension = true) {
  return `<div class="field"><label for="${id}">${label}${dimension ? `<span class="unit-label" aria-hidden="true">${unit}</span>` : ''}</label><input required type="${typeof value==='number'?'number':'text'}" id="${id}" name="${id}" ${typeof value==='number'?'step="any" min="0"':'maxlength="50"'} ${dimension ? 'data-dimension="true"':''} value="${esc(String(value))}"></div>`;
}
function addWindow(w = {name:`Window ${count+1}`,coverage:160,drop:220,fullness:2,panels:2}) {
  const i = count;
  const el = document.createElement('fieldset'); el.className='window-card'; el.dataset.window=String(i);
  el.innerHTML=`<legend>Window ${i+1}</legend><div class="window-top"><span class="eyebrow">WINDOW ${String(i+1).padStart(2,'0')}</span>${i>0?'<button type="button" class="text-button remove-window">Remove window</button>':''}</div><div class="fields two">${field(`w${i}-name`,'Window name',w.name,false)}<div class="field"><label for="w${i}-panels">Arrangement</label><select id="w${i}-panels"><option value="2" ${w.panels===2?'selected':''}>Equal pair · 2 panels</option><option value="1" ${w.panels===1?'selected':''}>Single panel</option></select></div>${field(`w${i}-coverage`,'Total coverage',Number((w.coverage/factor()).toFixed(8)))}${field(`w${i}-drop`,'Finished drop',Number((w.drop/factor()).toFixed(8)))}${field(`w${i}-fullness`,'Requested fullness ×',w.fullness,false)}</div><p class="small">Coverage is the total span to dress, including any returns or overlap your making method requires. Finished drop excludes top and bottom allowances.</p>`;
  windowsEl.append(el); count++;
  $<HTMLButtonElement>('add-window').disabled=count>=3;
}
function readNumber(id: string, dimension = true) {
  const el=input(id), raw=el.value.trim();
  if (!raw || !Number.isFinite(Number(raw))) throw new PlanError(id, `${el.labels?.[0]?.firstChild?.textContent?.trim() || 'This field'} needs a finite number.`);
  return Number(raw) * (dimension ? factor() : 1);
}
function read(): Project {
  const match=$<HTMLSelectElement>('match').value as Match;
  return { unit, match, width:readNumber('width'), repeat:match==='plain'?0:readNumber('repeat'), phase:match==='plain'?0:readNumber('phase'), top:readNumber('top'), bottom:readNumber('bottom'), hem:readNumber('hem'), seam:readNumber('seam'), reserve:readNumber('reserve'), increment:readNumber('increment'), supported:input('supported').checked, windows:Array.from({length:count},(_,i)=>({name:input(`w${i}-name`).value,coverage:readNumber(`w${i}-coverage`),drop:readNumber(`w${i}-drop`),fullness:readNumber(`w${i}-fullness`,false),panels:readNumber(`w${i}-panels`,false)})) };
}
function clearErrors() { $('errors').hidden=true; form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid')); }
function invalidate() {
  const hadPlan=!!current; current=null;
  $('plan-summary').hidden=true; $('plan-details').hidden=true;
  $('plan-placeholder').hidden=false;
  $('tool-status').textContent=hadPlan?'Measurements changed. Generate a new plan before printing.':'Ready when you are. Generate a plan after checking your measurements.';
  document.body.classList.remove('has-plan');
}
function updatePattern() {
  const match=$<HTMLSelectElement>('match').value;
  for (const id of ['repeat','phase']) input(id).disabled=match==='plain';
  $('half-drop-warning').hidden=match!=='half-drop';
}
function apply(p: Project) {
  unit=p.unit; form.querySelector<HTMLInputElement>(`input[name="unit"][value="${unit}"]`)!.checked=true;
  $<HTMLSelectElement>('match').value=p.match;
  for (const k of ['width','repeat','phase','top','bottom','hem','seam','reserve','increment'] as const) input(k).value=String(Number((p[k]/factor()).toFixed(8)));
  input('supported').checked=p.supported;
  windowsEl.replaceChildren(); count=0; p.windows.forEach(w=>addWindow(w));
  document.querySelectorAll('.unit-label').forEach(el=>el.textContent=unit);
  updatePattern(); clearErrors(); invalidate();
}
function render(plan: Plan) {
  current=plan; const p=plan.project;
  $('plan-placeholder').hidden=true; $('plan-summary').hidden=false;
  $('plan-summary').innerHTML=`<div class="summary-card"><p class="eyebrow">YOUR FABRIC ORDER</p><div class="purchase-amount">${buyMeasure(plan.purchase)}</div><p class="small">Rounded up to ${measure(p.increment)} selling increments</p>${plan.experimental?'<div class="warning"><strong>Experimental half-drop plan</strong><br>Awaiting practitioner verification. Do not cut from this plan.</div>':''}<dl class="summary-lines"><div><dt>Construction cuts</dt><dd>${measure(plan.cuts)}</dd></div><div><dt>Matching gaps</dt><dd>${measure(plan.gaps)}</dd></div><div><dt>Roll consumed</dt><dd>${measure(plan.consumed)}</dd></div><div><dt>Purchase reserve</dt><dd>${measure(p.reserve)}</dd></div><div><dt>Shop rounding surplus</dt><dd>${measure(plan.surplus)}</dd></div></dl><div class="summary-stats"><div><strong>${p.windows.length}</strong><span>window${p.windows.length===1?'':'s'}</span></div><div><strong>${plan.panels.length}</strong><span>panels</span></div><div><strong>${plan.pieces.length}</strong><span>full-width cuts</span></div></div><a class="button full-width" href="#plan-details">View my cutting sequence ↓</a><p class="small">${plan.experimental?'For evaluation only.':'Planning estimate: check actual cloth and construction.'} All pieces stay upright. Read the allowances before ordering.</p></div>`;
  const svgWidth=960, margin=20, axis=plan.purchase || 1;
  const scale=(n:number)=>margin+n/axis*(svgWidth-2*margin);
  const bands=plan.pieces.map((piece,i)=>{const x=scale(piece.start),width=Math.max(.1,scale(piece.end)-x);return `<rect x="${x}" y="44" width="${width}" height="75" fill="${piece.panel%2?'#b7c5ad':'#ddc1a5'}" stroke="#fffdf6" stroke-width="2"/><text x="${x+width/2}" y="84" text-anchor="middle" fill="#263f35" font-size="${plan.pieces.length>20?9:13}">${i+1}</text>`;}).join('');
  const panels=plan.panels.map(panel=>`<tr><th scope="row">${esc(panel.id)}<br><small>${esc(panel.window)}</small></th><td>${panel.count}</td><td>${measure(panel.target)}</td><td>${measure(panel.achieved)}</td><td>${measure(panel.length-p.top-p.bottom)}</td><td>${fmt(panel.fullness)}×</td></tr>`).join('');
  const rows=plan.pieces.map((piece,i)=>`<tr><th scope="row"><span class="table-id">${esc(piece.id)}</span><small>${esc(piece.window)}</small></th><td>${measure(piece.length)}</td><td>${measure(piece.gap)}</td><td>${measure(piece.start)}</td><td>${measure(piece.end)}</td><td>${piece.topPhase===null?'—':measure(piece.topPhase)}</td><td>${piece.rawPhase===null?'—':measure(piece.rawPhase)}</td><td>${i+1}</td></tr>`).join('');
  const labels=plan.pieces.map(piece=>`<article class="piece-label"><p class="eyebrow">${esc(piece.window)} · PANEL ${piece.panel}</p><h3>${esc(piece.id)}</h3><p><strong>↑ UPRIGHT · TOP EDGE</strong></p><p>Cut ${measure(p.width)} wide × ${measure(piece.length)} long</p><p>Finished drop ${measure(piece.length-p.top-p.bottom)} · top ${measure(p.top)} · bottom ${measure(p.bottom)}</p><p>Roll start ${measure(piece.start)} · end ${measure(piece.end)}</p><p>Raw phase ${piece.rawPhase===null?'not applicable':measure(piece.rawPhase)}<br>Finished-top phase ${piece.topPhase===null?'not applicable':measure(piece.topPhase)}</p><small>${plan.experimental?'EXPERIMENTAL · DO NOT CUT':'Check actual cloth before cutting'} · Schematic plan</small></article>`).join('');
  const joins=plan.panels.map(panel=>{const parts=plan.pieces.filter(piece=>piece.windowIndex===panel.windowIndex&&piece.panel===panel.panel);return `<article class="join-card"><h3>${esc(panel.id)} · ${esc(panel.window)}</h3><div class="join-strips">${parts.map(piece=>`<div><span>${esc(piece.id)}</span><strong>↑</strong><small>Top phase<br>${piece.topPhase===null?'plain':measure(piece.topPhase)}</small></div>`).join('')}</div><p class="small">Join in the shown left-to-right order. Full-width strips, upright. Side and joining allowances are already included in width coverage.</p></article>`;}).join('');
  $('plan-details').innerHTML=`<div class="result-heading"><div><p class="eyebrow">FROM THE SCREEN TO YOUR WORKROOM</p><h2>Your cutting record.</h2></div><button type="button" class="button button-light no-print" id="print-plan">Print plan & labels ↗</button></div><div class="print-overview"><strong>Selvedge · ${plan.experimental?'EXPERIMENTAL HALF-DROP · DO NOT CUT':'Planning record'}</strong><p>Order ${buyMeasure(plan.purchase)} · ${plan.pieces.length} cuts · ${p.windows.length} windows · ${p.match} match</p></div>${plan.experimental?'<div class="warning"><strong>Half-drop planning is awaiting practitioner verification.</strong> Numerical phase compatibility is not proof that a real fabric’s side edges match. Do not cut fabric from this experimental plan.</div>':''}<p>Roll zero is your marked motif datum. Positions are measured down the continuous roll. Cut in the listed order. Gaps include initial alignment. These diagrams are schematic, not scale templates.</p><dl class="assumptions"><div><dt>Usable width</dt><dd>${measure(p.width)}</dd></div><div><dt>Top / bottom</dt><dd>${measure(p.top)} / ${measure(p.bottom)}</dd></div><div><dt>Side hem / join edge</dt><dd>${measure(p.hem)} / ${measure(p.seam)}</dd></div><div><dt>Full repeat / top phase</dt><dd>${p.match==='plain'?'Plain':`${measure(p.repeat)} / ${measure(p.phase)}`}</dd></div><div><dt>Reserve / increment</dt><dd>${measure(p.reserve)} / ${measure(p.increment)}</dd></div><div><dt>Arithmetic</dt><dd>${measure(plan.cuts)} cuts + ${measure(plan.gaps)} gaps + ${measure(p.reserve)} reserve + ${measure(plan.surplus)} rounding = ${measure(plan.purchase)}</dd></div></dl><h3>The continuous roll</h3><div class="roll-diagram"><svg viewBox="0 0 960 155" role="img" aria-labelledby="roll-title roll-description"><title id="roll-title">Your fabric roll sequence</title><desc id="roll-description">Numbered construction cuts in sequence. Pale space between cuts is matching gap. The tables below contain every measurement.</desc><rect x="20" y="44" width="920" height="75" fill="#eee8db"/>${bands}<path d="M20 133H940" stroke="#8a8b7b"/><text x="20" y="28" font-size="12" fill="#5a675b">ROLL ZERO</text><text x="940" y="28" text-anchor="end" font-size="12" fill="#5a675b">${buyMeasure(plan.purchase)} TO BUY</text></svg></div><h3>Finished panel coverage</h3><p>Keeping full widths may produce extra fullness. Accept the achieved dimensions before ordering; the tool never silently splits a width.</p><div class="table-scroll" tabindex="0" role="region" aria-label="Panel coverage table"><table><caption>Flat finished panel widths after seam and side-hem consumption</caption><thead><tr><th scope="col">Panel</th><th scope="col">Full widths</th><th scope="col">Requested flat width</th><th scope="col">Achieved flat width</th><th scope="col">Finished drop</th><th scope="col">Achieved fullness</th></tr></thead><tbody>${panels}</tbody></table></div><h3>Cutting sequence</h3><p class="small">Dimensions below are ${unit==='cm'?'centimetres':'inches'}. Up to three decimal places are shown; measure conservatively on real cloth. Phase is distance into one full repeat.</p><div class="table-scroll" tabindex="0" role="region" aria-label="Cutting sequence table"><table><caption>Construction lengths and roll positions; no reserve is assigned to a piece</caption><thead><tr><th scope="col">Piece</th><th scope="col">Cut length</th><th scope="col">Gap before</th><th scope="col">Roll start</th><th scope="col">Roll end</th><th scope="col">Top phase</th><th scope="col">Raw phase</th><th scope="col">Order</th></tr></thead><tbody>${rows}</tbody></table></div><h3>Joining order</h3><p>Phase alternates within each half-drop panel and restarts for each separate panel. Matching the centre motif across a curtain pair is not modelled.</p><div class="join-grid">${joins}</div><section class="label-section"><h3>Labels for your pieces</h3><p>Keep each label with its corresponding fabric piece. The arrow marks the upright top.</p><div class="piece-labels">${labels}</div></section><p class="small">Prepared from your inputs using Selvedge method v1. ${plan.experimental?'Practitioner review outstanding.':''} Shrinkage, fabric flaws, horizontal motif centring and unusual edge matches are outside the model. <a href="/methodology/">Method and limitations</a>.</p>`;
  $('plan-details').hidden=false; document.body.classList.add('has-plan');
  $('tool-status').textContent=`Plan generated: ${plan.pieces.length} cuts, ${buyMeasure(plan.purchase)} to buy.${plan.experimental?' Experimental half-drop; do not cut.':''}`;
  $('print-plan').addEventListener('click',()=>{if(current){track('print_plan');window.print();}});
}
form.addEventListener('submit',e=>{ e.preventDefault(); clearErrors(); invalidate(); try{render(calculate(read()));track('plan_generated');$('plan-details').focus();}catch(error){ const err=error instanceof PlanError?error:new PlanError('','Unable to generate this plan. Check your inputs.'); $('errors').textContent=err.message; $('errors').hidden=false; if(err.field&&$(err.field)) $(err.field).setAttribute('aria-invalid','true'); $('errors').focus(); track('validation_error');} });
form.addEventListener('input',()=>{if(!started){started=true;track('tool_started');}invalidate();clearErrors();});
form.addEventListener('change',e=>{
  const target=e.target as HTMLInputElement;
  if(target.name==='unit') { const next=target.value as 'cm'|'in', old=unit, multiplier=old===next?1:next==='in'?1/2.54:2.54; form.querySelectorAll<HTMLInputElement>('[data-dimension]').forEach(el=>{if(el.value.trim()&&Number.isFinite(Number(el.value)))el.value=String(Number((Number(el.value)*multiplier).toFixed(8)));}); unit=next; document.querySelectorAll('.unit-label').forEach(el=>el.textContent=unit); }
  updatePattern(); invalidate();
});
$('add-window').addEventListener('click',()=>{if(count<3){addWindow();invalidate();input(`w${count-1}-name`).focus();}});
windowsEl.addEventListener('click',e=>{const button=(e.target as HTMLElement).closest('.remove-window');if(!button)return; const idx=Number(button.closest<HTMLElement>('[data-window]')!.dataset.window);const data=Array.from({length:count},(_,i)=>({name:input(`w${i}-name`).value,coverage:input(`w${i}-coverage`).value,drop:input(`w${i}-drop`).value,fullness:input(`w${i}-fullness`).value,panels:$<HTMLSelectElement>(`w${i}-panels`).value})).filter((_,i)=>i!==idx); windowsEl.replaceChildren();count=0;data.forEach(w=>{addWindow();const i=count-1;for(const k of ['name','coverage','drop','fullness','panels'] as const)($(`w${i}-${k}`) as HTMLInputElement).value=w[k];});invalidate();$('add-window').focus();});
$('load-example').addEventListener('click',()=>{apply(defaultProject());render(calculate(read()));$('tool-status').textContent='Worked example loaded. Replace these measurements with your own. This is not practitioner verification.';});
$('save-project').addEventListener('click',()=>{try{const p=read();calculate(p);localStorage.setItem(key,JSON.stringify({version:1,project:p}));$('storage-status').textContent='Saved on this device. Changes are not saved automatically.';}catch{$('storage-status').textContent='Could not save. Check valid inputs and scope confirmation, and ensure browser storage is available.';}});
$('restore-project').addEventListener('click',()=>{try{const raw=localStorage.getItem(key);if(!raw){$('storage-status').textContent='No saved project on this device.';return;}if(raw.length>20000)throw new Error();const data=JSON.parse(raw);if(data.version!==1)throw new Error();calculate(data.project);apply(data.project);$('storage-status').textContent='Saved inputs restored. Generate a fresh plan before printing.';}catch{$('storage-status').textContent='Saved data could not be restored. It may be invalid or storage may be unavailable.';}});
$('clear-project').addEventListener('click',()=>{try{localStorage.removeItem(key);$('storage-status').textContent='Saved copy forgotten. The current form is unchanged.';}catch{$('storage-status').textContent='Browser storage is unavailable.';}});
window.addEventListener('beforeprint',()=>{document.body.classList.toggle('has-plan',!!current);});
windowsEl.replaceChildren();count=0;addWindow({name:'Living room',coverage:160,drop:220,fullness:2,panels:2});updatePattern();
