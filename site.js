const el = id => document.getElementById(id)
const number = (v, digits=0) => v.toLocaleString('fr-FR',{minimumFractionDigits:digits,maximumFractionDigits:digits})
const euro = n => number(n)+' €'
const data = `
Brioude;45,90;1236;292;2,1
Saint-Étienne-sur-Blesle;41,37;181;73;34,0
Espalem;41,18;795;538;33,3
Javaugues;41,05;279;146;18,6
Blesle;41,00;1109;430;14,1
Fontannes;38,42;61;-158;1,3
Saint-Géron;37,59;153;-491;12,7
Lavaudieu;36,88;129;52;10,8
Lorlanges;36,37;277;-67;9,3
Torsiac;35,94;372;180;66,6
Léotoing;35,46;296;55;26,3
Paulhac;35,43;589;269;22,6
Lamothe;34,98;118;-51;3,2
Beaumont;34,96;121;27;9,5
Bournoncle-Saint-Pierre;34,66;1226;845;23,7
Saint-Beauzire;34,56;241;144;8,8
Grenier-Montgon;34,04;123;-149;14,5
Saint-Laurent-Chabreuges;33,19;493;207;40,5
Agnat;32,78;43;-18;2,7
Autrac;32,23;38;10;6,9
Chaniat;32,16;277;245;17,1
Cohade;31,76;543;127;11,5
Vieille-Brioude;31,49;1531;448;21,9
Lubilhac;31,06;254;-443;22,8
Saint-Ilpize;30,66;283;97;17,1
Frugières-le-Pin;30,63;117;92;13,7
Saint-Just-près-Brioude;29,82;184;-28;7,7
`.trim().split('\n').map(line=>{
  const [name,...values]=line.split(';')
  return [name,...values.map(v=>Number(v.replace(',','.')))]
})
const clean = s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[- ]/g,'')
let column=1, direction=-1, expanded=false
const headers=document.querySelectorAll('#communes th')
function render(){
  const query=clean(el('search').value)
  const list=data.filter(row=>clean(row[0]).includes(query)).sort((a,b)=>direction*(column?a[column]-b[column]:a[0].localeCompare(b[0],'fr')))
  const shown=expanded||query?list:list.slice(0,7)
  el('rows').innerHTML=shown.map(([name,tax,cash,delta,months])=>
    '<tr class="'+(name==='Brioude'?'home':'')+'">'+[name,number(tax,2)+' %',number(cash)+' k€',(delta>0?'+':'')+number(delta)+' k€',number(months,1)].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
  ).join('')
  el('count').textContent=shown.length?shown.length+' sur 27 communes':'Aucune commune trouvée'
  el('more').hidden=!!query
  el('more').textContent=expanded?'Réduire le tableau ↑':'Afficher les 27 communes ↓'
}
headers.forEach((th,i)=>th.querySelector('button').onclick=()=>{
  direction=column===i?-direction:i?-1:1
  column=i
  headers.forEach(h=>h.removeAttribute('aria-sort'))
  th.setAttribute('aria-sort',direction===1?'ascending':'descending')
  render()
})
el('more').onclick=()=>{
  expanded=!expanded
  render()
  if(!expanded)el('communes').scrollIntoView()
}
el('search').oninput=render
render()
function bars(id,items,max=items[0][1]){
  el(id).innerHTML=items.map(([name,value])=>'<div class="bar" style="--w:'+value/max*100+'%"><div class="line">'+name+'<b>'+(max===100?number(value,1)+' %':euro(value))+'</b></div></div>').join('')
}
bars('culture',[['Actions culturelles',252383],['Médiathèque',212288],['Musées',200648],['Stades',191387],['Salles de sport et gymnases',124251],['Théâtres et spectacles',102870],['Autres dépenses sportives',99426],['Patrimoine',10862]])
bars('taxes',[['Population de référence',39.1],['Foncier bâti intercommunal',51],['GEMAPI sur le bâti',49.8],['Ordures ménagères (TEOM)',50.5],['CFE (produits connus)',64.4]],100)
bars('clect',[['Pompiers (SDIS)',721536],['Aquabulle',534824],['École de musique',322918],['Développement économique',296100],['Enfance et jeunesse',235670],['Tourisme',200892],['Salles de sport',153447],['Urbanisme (PLUi)',87636],['Aire des gens du voyage',87369],['Portage des repas',73319],['Cinéma',66264],['Mission locale',42600],['Colibri',38868],['Bus France Services et numérique',20039],['Téléalarme',12993]])
const POINT=120133, MEDIANE=34.81, TAUX=45.9
function simulate(){
  const saving=el('saving').valueAsNumber, base=el('base').valueAsNumber
  const points=saving/POINT, gap=TAUX-MEDIANE
  el('amount').textContent=euro(saving)
  el('result').textContent=base>=0&&Number.isFinite(base)?euro(Math.round(base*points/100)):'Base invalide'
  el('rate').textContent='Le taux communal passerait de 45,90 % à '+number(Math.max(TAUX-points,0),2)+' %.'
  const share=Math.min(points/gap,1)
  el('gauge').style.width=(share*100)+'%'
  el('gaugeText').textContent=points>=gap
    ?'Brioude retrouverait le taux médian des 26 autres communes (34,81 %).'
    :'Cela comble '+number(share*100)+' % de l’écart avec le taux médian des 26 autres communes (34,81 %). Il faudrait 1,33 M€ pour le combler entièrement.'
  document.querySelectorAll('.presets button').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.v===saving)))
}
document.querySelectorAll('.presets button').forEach(btn=>btn.onclick=()=>{el('saving').value=btn.dataset.v;simulate()})
el('saving').oninput=el('base').oninput=simulate
simulate()
// Comparaison à base imposable constante, indépendante du scénario budgétaire.
const otherRates=data.slice(1).map(row=>row[1]).sort((a,b)=>a-b)
const medianRate=(otherRates[12]+otherRates[13])/2
const comparisonSelect=el('otherTown')
data.map(([name],i)=>({name,i})).slice(1).sort((a,b)=>a.name.localeCompare(b.name,'fr')).forEach(({name,i})=>{
  comparisonSelect.add(new Option(name,String(i)))
})
function compareTax(){
  const base=el('taxBase').valueAsNumber
  const [town,rate]=Number(comparisonSelect.value)?data[Number(comparisonSelect.value)]:['Taux médian',medianRate]
  const brioude=data[0][1]
  const valid=Number.isFinite(base)&&base>=0&&base<=Number.MAX_SAFE_INTEGER/100
  const euros=v=>number(v,2)+' €'
  el('taxBars').innerHTML=valid?[[data[0][0],brioude],[town,rate]].map(([name,tax])=>
    '<div class="bar" style="--w:'+tax/brioude*100+'%"><div class="line"><span>'+name+' · '+number(tax,2)+' %</span><b>'+euros(base*tax/100)+'</b></div></div>'
  ).join(''):''
  el('taxGap').textContent=valid?euros(base*(brioude-rate)/100):''
  el('taxCaption').textContent=valid?(base===0?'Écart nul pour une base de 0 €':'de plus par an à Brioude sur la part communale'):'Indique une base imposable positive ou nulle.'
  el('taxPoints').textContent='Écart de taux de '+number(brioude-rate,2)+' points, soit '+number((brioude/rate-1)*100,1)+' % de plus.'
}
comparisonSelect.onchange=el('taxBase').oninput=compareTax
compareTax()

// cfe-2025.csv : commune, population 2023, CFE, AC nette, allocation industrielle, base bâtie, taux.
const businessTax=[["Agnat", 170, 1227, -5231.1, 0, 159033, 32.78], ["Autrac", 50, 2299, 10275.0, 0, 59238, 32.23], ["Beaumont", 268, 2812, -6312.0, 0, 267388, 34.96], ["Blesle", 611, 51337, 138171.0, 3106, 865223, 41.0], ["Bournoncle-Saint-Pierre", 1075, 32464, 11846.17, 8246, 1244849, 34.66], ["Brioude", 6527, 978139, 1408304.94, 327687, 12013287, 45.9], ["Chaniat", 164, 3416, -2874.0, 0, 146611, 32.16], ["Cohade", 893, 201889, 192057.0, 66014, 1438891, 31.76], ["Espalem", 329, 3960, 25390.46, 0, 267776, 41.18], ["Fontannes", 875, 18290, -3540.28, 5322, 808169, 38.42], ["Frugières-le-Pin", 185, 1059, 9807.0, 0, 172769, 30.63], ["Grenier-Montgon", 112, 6180, 9642.0, 3915, 122370, 34.04], ["Javaugues", 174, 2315, -4771.82, 0, 154866, 41.05], ["Lamothe", 819, 14771, 5586.7, 0, 809691, 34.98], ["Lavaudieu", 243, 5043, -1161.0, 7, 277435, 36.88], ["Léotoing", 226, 4472, 16010.0, 0, 236881, 35.46], ["Lorlanges", 425, 33135, 69728.0, 483, 442092, 36.37], ["Lubilhac", 105, null, -1439.0, 192, 99708, 31.06], ["Paulhac", 590, 61900, 62589.59, 31131, 685897, 35.43], ["Saint-Beauzire", 457, 12609, 5346.0, 3028, 355047, 34.56], ["Saint-Étienne-sur-Blesle", 53, 2207, 10170.0, 0, 66681, 41.37], ["Saint-Géron", 243, null, -3774.0, 34968, 289680, 37.59], ["Saint-Ilpize", 202, 4896, 18942.52, 0, 285544, 30.66], ["Saint-Just-près-Brioude", 398, 9031, -9286.0, 183, 414867, 29.82], ["Saint-Laurent-Chabreuges", 253, 3598, -1406.0, 0, 234019, 33.19], ["Torsiac", 62, null, 4276.0, 63, 57595, 35.94], ["Vieille-Brioude", 1236, 62209, 71090.67, 19156, 1666084, 31.49]]
const cfeLabels=['CFE pour la ComCom','Attribution nette à la commune','Compensation du foncier industriel','Base imposable du bâti','Taux communal sur le bâti']
const cfeTown=el('cfeTown')
const city=businessTax.find(r=>r[0]==='Brioude')
for(const [name] of businessTax){
  if(name!==city[0]) cfeTown.add(new Option(name,name))
}
cfeTown.value='Cohade'
function renderCfe(){
  const other=businessTax.find(r=>r[0]===cfeTown.value)
  const perCapita=el('cfeUnit').value==='person'
  function amount(row,k){
    if(k===6)return number(row[k],2)+' %'
    if(row[k]===null)return 'Non publié'
    return number(row[k]/(perCapita?row[1]:1),perCapita||k===3?2:0)+' €'
  }
  const metric=Number(el('cfeMetric').value)||2
  const score=r=>r[metric]===null ? -Infinity : r[metric]/(perCapita && metric!==6 ? r[1] : 1)
  const ranked=[...businessTax].sort((a,b)=>score(b)-score(a)||a[0].localeCompare(b[0],'fr'))
  el('cfeHeading').textContent=cfeLabels[metric-2]+(metric===6?' (%)':perCapita?' (€/hab.)':' (€)')
  el('cfeRanking').innerHTML=ranked.map(r=>
    '<tr'+(r===city||r===other?' class="compared"':'')+'><td>'+r[0]+'</td><td>'+amount(r,metric)+'</td></tr>').join('')
  el('cfeName').textContent=other[0]
  el('cfeValues').innerHTML=cfeLabels.map((label,i)=>
    '<tr><td>'+label+'</td><td>'+amount(city,i+2)+'</td><td>'+amount(other,i+2)+'</td></tr>').join('')
  el('cfeInfo').textContent=(perCapita?'Montants divisés par la population municipale 2023. ':'Montants annuels 2025. ')+number(city[1])+' habitants à Brioude et '+number(other[1])+' à '+other[0]+'.'
}
el('cfeMetric').onchange=cfeTown.onchange=el('cfeUnit').onchange=renderCfe
renderCfe()
