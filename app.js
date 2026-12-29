'use strict'
const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const symbols={
  sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42',
  moon:'M20.9 13.2A9 9 0 0 1 10.8 3.1a9.03 9.03 0 1 0 10.1 10.1Z',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2',
  clip:'M8 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M9 3h6v4H9zM8 12h8m-8 4h6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 0 1 6 .5c0 2.5-3 2.5-3 4.5m0 3h.01',
  reset:'M3 5v6h6M3 11a9 9 0 1 1 1.3 6',
  hospital:'M5 21V5q0-2 2-2h10q2 0 2 2v16M2 21h20M9 21v-5h6v5M12 6.5v6M9 9.5h6',
  chat:'M21.5 11c0 5.2-4 9-9.5 9-1.6 0-2.6-.2-4-.7l-5.5 2 1.7-5.1C3 15 2.5 13 2.5 11 2.5 6 6.5 2 12 2s9.5 4 9.5 9ZM7.5 11h.1m4.4 0h.1m4.4 0h.1',
  file:'M5 4q0-2 2-2h7l5 5v13q0 2-2 2H7q-2 0-2-2zM14 2v6h5M9 12h6m-6 4h5',
  referral:'M5 4q0-2 2-2h7l5 5v13q0 2-2 2H7q-2 0-2-2zM14 2v6h5M9 11h4M9 15h6M9 18h4',
  calendar:'M4 5H20Q22 5 22 7V19Q22 21 20 21H4Q2 21 2 19V7Q2 5 4 5M7 3V7M17 3V7M2 10H22M8.5 15l2.4 2.3 4.6-4.5',
  check:'M4 12l5 5L20 6',camera:'M3 7h5l2-3h4l2 3h5v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 15H3V5q0-2 2-2h10v1',
  download:'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',
  steps:'M3 6h.2M7 6h14M3 12h.2M7 12h14M3 18h.2M7 18h14',
  edit:'M16 4l4 4M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16z'
}
const icon=id=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[id]+'"/></svg>'
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const btn=(act,label,opts={})=>'<button type="button" data-act="'+act+'" class="'+(opts.cls||'')+'" '+(opts.aria?'aria-label="'+esc(opts.aria)+'"':'')+' '+(opts.attrs||'')+'>'+(opts.icon?icon(opts.icon):'')+esc(label)+'</button>'
const optionList=(items,val,first='Choose an option',placeholderOnly=false)=>(placeholderOnly?(val?'':'<option value="" disabled hidden selected>'+esc(first)+'</option>'):'<option value="">'+esc(first)+'</option>')+items.map(item=>{
  const [k,l]=Array.isArray(item)?item:[item,item]
  return '<option value="'+esc(k)+'" '+(String(k)===String(val)?'selected':'')+'>'+esc(l)+'</option>'
}).join('')
// Demo only: these logins ship with the page, so anyone can read them. Real patient data needs server-side sign-in.
const staff={frontdesk:{password:'54321',role:1},physician:{password:'12345',role:2}}
const viewNames=['','Front desk view','Physician view']
let signing=location.hash==='#staff'
// Set while the demo bypass is open: {role}, 1 for front desk or 2 for physician.
let preview=null,sentAt=null
const sentText=()=>sentAt.toLocaleString('en-US',{dateStyle:'long',timeStyle:'short'})
let a={},step=0,part=0,role=0,editing=false,reviewed=false,sent=false,yearList=false,changed=false
const files={},prefs={size:'regular',contrast:false,short:false}
// Every staff view, signed in or bypassed, shows the intake the visitor sent.
function currentRecord(){
  return {a,files,role:preview?.role??role,sent,reviewed}
}
function openStaffPreview(){
  if(!signing||role||!sent)return
  preview={role:1}
  signing=false
  render()
}
function exitStaffPreview(){
  if(!preview)return
  preview=null
  signing=true
  render()
}
const modal=$('#modal'),main=$('main')
let backup=null,provider='',prevFocus=null,completed=new Set(),portalChoice='MyChart'
const current=()=>sections[step]
const allowed=section=>section.fields.filter(f=>visible(f,a))
const activeGroups=(i=step)=>sections[i].groups.filter(g=>g.fields.some(f=>visible(f,a)))
const pageFields=()=>prefs.short&&step<7?activeGroups()[part].fields.filter(f=>visible(f,a)):allowed(current())
const say=msg=>{$('#announce').textContent=msg}
const focusEl=(el,where='nearest')=>{if(el){el.focus({preventScroll:true});el.scrollIntoView({block:where})}}
const titleFocus=(top=false)=>{
  $('#pageTitle')?.focus({preventScroll:true})
  if(!top&&window.matchMedia('(max-width: 800px)').matches)main.scrollIntoView({block:'start'})
  else window.scrollTo(0,0)
}
// The visible value can take more than one line. Keep the native control for
// mobile pickers, keyboard navigation, form validation and assistive technology.
function visibleValue(value,type){
  const label=esc(value)
  return type==='url'||type==='email'?label.replace(/([/@.]+)/g,'$1<wbr>'):label
}
function fittedControl(control,value,type){
  return '<span class="fitted">'+control+'<span class="readout" aria-hidden="true">'+visibleValue(value,type)+'</span></span>'
}
function selectControl(id,items,val,attr='',hint,placeholderOnly=false){
  const selected=items.find(item=>String(Array.isArray(item)?item[0]:item)===String(val))
  const value=Array.isArray(selected)?selected[1]:selected
  return fittedControl('<select id="'+id+'" '+attr+'>'+optionList(items,val,hint,placeholderOnly)+'</select>',value??hint??'Choose an option')
}
function textControl(id,attrs,value='',placeholder='',type='text'){
  const props='id="'+id+'" '+attrs+(placeholder?' placeholder="'+esc(placeholder)+'"':'')
  if(type==='text'||type==='area'){
    const config=type==='area'?'rows="2" maxlength="1500"':'rows="1" maxlength="180"'
    return fittedControl('<textarea '+props+' '+config+'>'+esc(value)+'</textarea>',value||placeholder)
  }
  const limit=type==='url'||type==='search'?'':' maxlength="180"'
  return fittedControl('<input '+props+' type="'+type+'"'+limit+' value="'+esc(value)+'">',value||placeholder,type)
}
function updateReadout(el){
  if(!el.parentElement?.classList.contains('fitted'))return
  const value=el.tagName==='SELECT'?el.selectedOptions[0]?.text:el.value||el.placeholder
  const label=el.nextElementSibling
  if(!label||label.textContent===(value||''))return
  if(el.type==='url'||el.type==='email')label.innerHTML=visibleValue(value,el.type)
  else label.textContent=value||''
}
function radio(key,value,label,checked,attrs='',big=''){
  const input='<input type="radio" name="'+key+'" value="'+esc(value)+'" '+(checked?'checked ':'')+attrs+'>'
  return '<label class="choice '+(big?'big':'')+'">'+input+'<span>'+esc(label)+'</span>'+(big?icon(big):'')+'</label>'
}
function checkbox(id,label,desc,checked=false,cls='setting',attrs=''){
  return '<label class="'+cls+'"><input type="checkbox" id="'+id+'" '+(checked?'checked ':'')+attrs+'><span><b>'+esc(label)+'</b>'+(desc?'<small>'+esc(desc)+'</small>':'')+'</span></label>'
}
// Birth year appears in the same date group only after month and day.
function birth(){
  const {month:m,day:d,year:y}=a.dob||{}
  const yearInput=yearList?selectControl('year',years,y,'data-date="year" required','Year'):'<input id="year" inputmode="numeric" maxlength="4" placeholder="YYYY" data-date="year" required value="'+esc(y)+'">'
  return '<p class="hint">Choose the month and day first. Then type or select the year.</p><div class="dob-row"><div><label for="month">Month</label>'+selectControl('month',months.map((x,i)=>[pad(i+1),x]),m,'data-date="month" required','Month')+'</div>'+
    '<div><label for="day">Day</label>'+selectControl('day',Array.from({length:daysInMonth(m)},(_,i)=>[pad(i+1),i+1]),d,'data-date="day" required '+(!m?'disabled':''),'Day')+'</div>'+
    (m&&d?'<div><label for="year">Year</label><div>'+yearInput+btn('yearMode',yearList?'Type year':'Pick from list')+'</div></div>':'')+'</div>'+
    '<div id="birthResult" class="date-result" role="status">'+(m&&d&&y&&!dobError(a.dob)?esc(dobText(a.dob)):'')+'</div>'
}
function updateDob(el){
  const k=el.dataset.date
  const d=a.dob??={}
  d[k]=el.value
  if(k==='month'&&(!d.month||Number(d.day)>daysInMonth(d.month)))d.day=''
  if(k==='year'){
    $('#birthResult').textContent=dobError(d)?'':dobText(d)
  }else{
    const wrapper=$('#wrap-dob'),markup=document.createElement('div')
    markup.innerHTML=birth()
    const row=$('.dob-row',wrapper)
    if(k==='month')row.children[1].replaceWith($('.dob-row',markup).children[1].cloneNode(true))
    row.children[2]?.remove()
    if($('.dob-row',markup).children[2])row.append($('.dob-row',markup).children[2])
    $('#birthResult').textContent=dobError(d)?'':dobText(d)
    if(k==='day'&&d.day&&!d.year)say('Now enter your birth year.')
  }
}
const addLabels={personal:'List conditions',surgery:'List procedures',family:'List conditions',meds:'List medicines',allergy:'List allergies'}
function historyText(k,r){
  if(r?.status==='none')return healthDefs[k].none
  if(r?.status==='unsure')return unsure
  if(r?.status==='listed')return r.entries.map(e=>entryText(k,e)).join('\n')
  return ''
}
function healthControl(k){
  const d=healthDefs[k],r=a[k]||{}
  const choices=[['listed',addLabels[k]],['none',d.none],['unsure',unsure]]
  return '<div class="choices three">'+choices.map(([v,l])=>radio(k,v,l,r.status===v,'data-status="'+k+'" required')).join('')+'</div><div id="list-'+k+'">'+healthRows(k)+'</div>'
}
function healthRows(k){
  const d=healthDefs[k],r=a[k]
  if(r?.status!=='listed')return ''
  return '<div class="box">'+r.entries.map((e,i)=>{
    const id=k+'-'+i
    const prop=(key,label,options,required,placeholder)=>{
      const attrs='data-health="'+k+'" data-index="'+i+'" data-prop="'+key+'" '+(required?'required':'')
      const target=id+'-'+key
      const control=options?selectControl(target,options,e[key],attrs,placeholder,k==='meds'&&key==='frequency'):
        textControl(target,attrs,e[key],placeholder)
      return '<div><label for="'+target+'">'+esc(label)+'</label>'+control+'</div>'
    }
    return '<div class="entry" role="group" aria-labelledby="'+id+'-title"><div class="spread"><b id="'+id+'-title">'+esc(d.single[0].toUpperCase()+d.single.slice(1))+' '+(i+1)+'</b>'+
      btn('remove:'+k+':'+i,'Remove',{cls:'danger',aria:'Remove '+d.single+' '+(i+1)})+'</div><div class="twocol">'+
      prop('choice',d.label,d.items,true,'Select or choose Other')+
      (e.choice==='Other'?prop('custom','Enter '+d.label.toLowerCase(),null,true):'')+
      (d.detailLabel?prop('detail',d.detailLabel,d.details||(d.detailType==='year'?years:null),k==='allergy',k==='allergy'?'Choose a reaction':k==='meds'?'Enter dose if known':'Select if known'):'')+
      (d.details&&e.detail==='Other'?prop('detailCustom','Describe '+(k==='allergy'?'the reaction':'the relationship'),null,true):'')+
      (k==='meds'?prop('reason','What do you take it for? (optional)',null,false,'e.g. Headaches')+prop('frequency','How often or when do you take it?',medFrequencies,true,'Select frequency')+
      (['As needed','Other'].includes(e.frequency)?prop('frequencyNote','How often when used? (optional)',null,false,'e.g. 1–2 times a day on days used'):''):'')+
      '</div>'+(k==='personal'&&e.choice?antibioticRows(e,i):'')+'</div>'
  }).join('')+'<div class="row">'+btn('add:'+k,'Add another '+d.single,{icon:'plus',cls:'outline'})+'</div></div>'
}
function antibioticRows(e,i){
  const id='personal-'+i+'-ab',courses=e.courses||[]
  const status='<label for="'+id+'">Have you taken antibiotics for this condition?</label>'+
    selectControl(id,['Yes','No','Not sure'],e.abStatus,'data-health="personal" data-index="'+i+'" data-prop="abStatus" required','Choose Yes, No or Not sure')
  const list=e.abStatus==='Yes'?'<div class="antibiotic-list">'+courses.map((c,j)=>{
    const row=id+'-'+j
    const prop=(key,label,opts,required=false)=>{
      const target=row+'-'+key,attrs='data-course="'+j+'" data-index="'+i+'" data-course-prop="'+key+'" '+(required?'required':'')
      return '<div><label for="'+target+'">'+esc(label)+'</label>'+
        (opts?selectControl(target,opts,c[key],attrs,'Choose or select Not sure'):textControl(target,attrs,c[key]))+'</div>'
    }
    return '<div class="antibiotic-course"><div class="spread"><b>Antibiotic '+(j+1)+'</b>'+
      (courses.length>1?btn('removeAb:personal:'+i+':'+j,'Remove',{cls:'danger',aria:'Remove antibiotic '+(j+1)+' for condition '+(i+1)}):'')+'</div>'+
      '<div class="twocol">'+prop('name','Antibiotic name',antibioticNames,true)+(c.name==='Other'?prop('custom','Enter antibiotic name',null,true):'')+
      prop('dates','Date(s) or duration (optional)',null)+'</div></div>'
  }).join('')+btn('addAb:personal:'+i,'Add another antibiotic',{icon:'plus',cls:'outline'})+'</div>':''
  return '<div class="antibiotics"><h3>Antibiotic history</h3>'+status+list+'</div>'
}
function updateEntries(k,focus){
  $('#list-'+k).innerHTML=healthRows(k)
  if(focus)focusEl($('#'+focus))
}
function portalBox(){
  return '<section class="box portal" aria-labelledby="portalTitle"><h2 id="portalTitle">Use your patient portal</h2>'+
    '<p>'+demoText('Choose which sample MyChart or Epic records to use. No password needed.')+'</p>'+
    '<div class="row">'+btn('portal','Try portal sign-in (demo)',{cls:'primary'})+btn('manual','Fill in myself',{cls:'outline'})+'</div>'+
    (provider?'<div class="compact marked" tabindex="-1">'+demoText('Sample answers added from '+esc(provider)+'.')+' You can still edit them.</div>':'')+
    (backup?btn('undoImport','Undo import',{icon:'reset'}):'')+'</section>'
}
function portalStart(){
  openModal('Choose a patient portal','<p>'+demoText('This demo uses a made-up account. It cannot access your medical records.')+'</p><div class="field"><label class="label" for="provider">Patient portal</label>'+
    selectControl('provider',['MyChart','Epic patient portal','Other patient portal'],portalChoice)+
    '</div><div class="row">'+btn('preview','Continue with sample account',{cls:'primary'})+btn('manual','Fill in myself',{cls:'outline'})+'</div>')
}
function portalPreview(){
  portalChoice=$('#provider').value
  const mock=sampleHistory()
  openModal('Review before importing','<p>'+demoText('<b>'+esc(portalChoice)+' demo.</b> Choose which sample answers to use.')+' Items you already filled in start unchecked.</p>'+
    healthKeys.map(k=>checkbox('pick-'+k,questions[k].label,historyText(k,mock[k]).replaceAll('\n',' • ')+(a[k]?.status?' · Replaces your current answer if checked.':''),!a[k]?.status,'import-choice','data-pick="'+k+'"')).join('')+
    '<p role="alert" class="error" id="import-error"></p><div class="row">'+btn('import','Confirm and fill in',{cls:'primary'})+btn('cancel','Cancel',{cls:'outline'})+'</div>')
}
function confirmImport(){
  const selected=$$('[data-pick]:checked',modal).map(el=>el.dataset.pick)
  if(!selected.length){$('#import-error').textContent='Choose at least one item or cancel.';return}
  backup={provider,fields:{}}
  provider=portalChoice
  const newData=sampleHistory()
  for(const k of selected){backup.fields[k]=a[k];a[k]=newData[k]}
  closeModal()
  changed=true;completed.delete(3);render(false)
  focusEl($('.portal .marked'))
  say('Imported '+selected.length+' categories. Check the entries below.')
}
function undoImport(){
  Object.assign(a,backup.fields);provider=backup.provider;backup=null
  completed.delete(3);render(false);focusEl($('[data-act="portal"]'));say('Import undone.')
}
function searchBox(){
  return '<p class="hint" id="searchHint">'+demoText('Use a sample pharmacy, enter one yourself or choose no pharmacy.')+'</p>'+
    textControl('pharm','aria-describedby="searchHint" aria-label="Search sample pharmacies"','','Search by name, city or ZIP','search')+'<div id="results" class="rxlist"></div><p role="status" class="compact marked" id="rxStatus"></p>'
}
function pharmacies(){
  if(!$('#pharm'))return
  const term=$('#pharm').value.toLowerCase().trim()
  const items=directory.map(r=>r.join(' · ')).concat([manual,'No preferred pharmacy'])
  const buttons=items.map((v,i)=>{
    if(i<directory.length&&!v.toLowerCase().includes(term))return ''
    const label=directory[i]?esc(directory[i][0])+'<small>'+esc(directory[i].slice(1).join(' · '))+'</small>':v
    return '<button type="button" class="outline" data-act="pharmacy:'+i+'" aria-pressed="'+(a.pharm===v)+'">'+label+'</button>'
  })
  $('#results').innerHTML=(!buttons.slice(0,3).some(Boolean)?'<p>'+demoText('No matching sample pharmacy.')+' Enter the details below.</p>':'')+buttons.join('')
  $('#rxStatus').textContent=a.pharm?'Selected · '+a.pharm:''
}
function attachmentControl(k){
  const hint=k==='lab'?'Take a photo of a paper result, attach a file saved from MyChart, or enter a sample link.':k.startsWith('card')?'You can add a picture of each side of the card.':'Add one or more pages, or bring a copy.'
  return '<div class="box picker"><p>'+hint+'</p>'+
    checkbox(k+'Later','I’ll bring a copy or provide it later','',a[k+'Later'],'later','data-answer="'+k+'Later"')+
    '<div class="row">'+btn('photo:'+k,'Take photo',{icon:'camera',cls:'outline'})+btn('file:'+k,'Attach files',{icon:'file',cls:'outline'})+'</div>'+
    '<p class="hint">Camera on supported phones. JPEG, PNG or PDF, up to 10 MB each.</p>'+
    '<div id="files-'+k+'">'+attachments(k,true)+'</div>'+
    (k==='lab'?'<label for="link" class="mini-label">Sample results link (optional)</label>'+textControl('link','data-answer="link"',a.link,'https://example.org/results','url')+'<p class="hint">'+demoText('Never include real links, passwords or access codes.')+'</p>':'')+'</div>'
}
function attachments(k,edit){
  const {files,role}=currentRecord()
  return (files[k]||[]).map((file,i)=>{
    const name=esc(file.name)
    const controls=edit?btn('file:'+k+':'+i,'Replace',{cls:'outline',aria:'Replace '+file.name})+btn('delete:'+k+':'+i,'Remove',{cls:'danger',aria:'Remove '+file.name}):
      role?'<a class="dl" href="'+file.url+'" download="'+name+'">'+icon('download')+'Download file</a>':''
    return '<div class="fileitem"><a target="_blank" rel="noopener noreferrer" href="'+file.url+'">'+(file.pdf?icon('file'):'<img src="'+file.url+'" alt="">')+'<span>Preview '+name+'</span></a><div class="row">'+controls+'</div></div>'
  }).join('')
}
function clearFiles(k){
  for(const f of files[k]||[])URL.revokeObjectURL(f.url)
  delete files[k];delete a[k+'Later'];if(k==='lab')delete a.link
}
function pickFile(k,camera,index){
  const el=document.createElement('input')
  el.hidden=true
  el.type='file'
  el.setAttribute('aria-label','Select '+fileNames[k].toLowerCase())
  el.oncancel=()=>el.remove()
  $('#wrap-'+k+'File').append(el)
  el.accept=camera?'image/jpeg,image/png':'image/jpeg,image/png,application/pdf'
  el.multiple=!camera&&index===undefined
  if(camera)el.setAttribute('capture','environment')
  el.onchange=()=>{
    if(!$('#files-'+k)||a[k]!=='Yes')return
    const added=Array.from(el.files)
    if(!added.length)return
    if(added.some(f=>!['image/jpeg','image/png','application/pdf'].includes(f.type)||!f.size||f.size>10485760)){
      showProblem({key:k+'File',msg:'Choose a JPEG, PNG or PDF file between 1 byte and 10 MB.'});return
    }
    const items=files[k]??=[]
    for(const f of added){
      const item={name:f.name,url:URL.createObjectURL(f),pdf:f.type==='application/pdf'}
      if(index===undefined)items.push(item)
      else{URL.revokeObjectURL(items[index].url);items[index]=item}
    }
    markChange(k+'File')
    $('#files-'+k).innerHTML=attachments(k,true)
    say('Attached '+items.length+' file'+(items.length===1?'':'s')+'.')
  }
  el.click()
}
function radioFields(f){
  return '<div class="choices '+(f.options.length===3?'three':'')+'">'+f.options.map((x,i)=>
    radio(f.key,x,x,a[f.key]===x,'data-answer="'+f.key+'" '+(f.optional?'':'required'),f.icons?.[i])).join('')+'</div>'
}
function field(f){
  const {key:k,type:t}=f,hidden=!visible(f,a),grouped=['dob','health','radio','attach','search'].includes(t)
  const req=f.optional?'':'required',attrs='data-answer="'+k+'" '+req+(f.hint?' aria-describedby="hint-'+k+'"':'')
  const label=esc(f.label)+(f.optional&&step!==6?' <span class="optional">(optional)</span>':'')
  const head=grouped?'<legend class="label">'+label+'</legend>':'<label class="label" for="'+k+'">'+label+'</label>'
  let body=''
  if(t==='radio')body=radioFields(f)
  else if(t==='dob')body=birth()
  else if(t==='select')body=selectControl(k,f.options,a[k],attrs)
  else if(t==='health')body=healthControl(k)
  else if(t==='attach')body=attachmentControl(k.slice(0,-4))
  else if(t==='search')body=searchBox()
  else if(t==='area')body=textControl(k,attrs,a[k],f.placeholder,'area')
  else{
    body=textControl(k,attrs,a[k],'',t==='person'?'text':t)
    if(t==='person')body+='<div class="row people">'+['None',unsure].map(v=>btn('person:'+k+':'+v,v,{cls:'outline',attrs:'aria-pressed="'+(a[k]===v)+'"',aria:f.label+', '+v})).join('')+'</div>'
  }
  const tag=grouped?'fieldset':'div'
  return '<'+tag+' class="field'+(k==='visit'?' first':'')+'" id="wrap-'+k+'" data-key="'+k+'" '+(hidden?'hidden':'')+'>'+head+
    (f.hint?'<p id="hint-'+k+'" class="hint">'+(f.demo?demoText(esc(f.hint)):esc(f.hint))+'</p>':'')+'<div class="answer">'+body+'<div class="error" id="err-'+k+'"></div></div></'+tag+'>'
}
function syncVisibility(){
  for(const f of current().fields){
    const k=f.key,show=visible(f,a),box=$('#wrap-'+k)
    if(!show){
      delete a[k]
      if(f.type==='attach')clearFiles(k.slice(0,-4))
    }
    if(box&&box.hidden===show)box.outerHTML=field(f)
  }
  $$('.group').forEach(g=>{g.hidden=!$('.field:not([hidden])',g)})
  if($('#topic')){
    const count=activeGroups().length
    $('#topic').textContent='Topic '+(part+1)+' of '+count
    $('.bottom .primary').textContent=editing&&part===count-1?'Save and review':'Continue'
  }
}
function issue(f){
  const {key:k,type:t}=f,v=a[k]
  const fail=(msg,target)=>({key:k,msg,target})
  if(t==='dob'){
    const err=dobError(v)
    if(err)return fail(err[1],err[0])
  }else if(t==='health'){
    if(!v?.status)return fail('Choose an option for '+f.label.toLowerCase()+'. You can choose “Not sure.”')
    if(v.status==='listed'){
      for(const [i,r] of v.entries.entries()){
        const d=healthDefs[k],id=k+'-'+i+'-'
        if(!r.choice)return fail('Choose from the list or select Other.',id+'choice')
        if(r.choice==='Other'&&!r.custom.trim())return fail('Enter the '+d.label.toLowerCase()+'.',id+'custom')
        if(k==='personal'){
          if(!r.abStatus)return fail('Choose whether you took antibiotics for this condition.',id+'ab')
          if(r.abStatus==='Yes'){
            for(const [j,c] of (r.courses||[]).entries()){
              if(!c.name)return fail('Choose an antibiotic or select Not sure.',id+'ab-'+j+'-name')
              if(c.name==='Other'&&!c.custom.trim())return fail('Enter the antibiotic name.',id+'ab-'+j+'-custom')
            }
            if(!r.courses?.length)return fail('Add an antibiotic or choose Not sure.',id+'ab')
          }
        }
        if(k==='meds'&&!r.frequency)return fail('Choose how often you take this medication, or select Not sure.',id+'frequency')
        if(k==='allergy'&&!r.detail)return fail('Choose a reaction or select Unsure.',id+'detail')
        if(d.details&&r.detail==='Other'&&!r.detailCustom.trim())return fail('Describe the '+(k==='allergy'?'reaction':'relationship')+'.',id+'detailCustom')
      }
    }
  }else if(t==='attach'){
    const key=k.slice(0,-4)
    if(key==='lab'&&a.link){
      try{
        const url=new URL(a.link)
        if(url.protocol!=='https:'||url.username||url.password)throw Error()
      }catch{return fail('Use a fictional link starting with https:// and no login details.','link')}
    }
    if(!files[key]?.length&&!a[key+'Later']&&!(key==='lab'&&a.link))return fail('Attach '+fileNames[key].toLowerCase()+' or choose “I’ll bring a copy or provide it later.”',key+'Later')
  }else if(t==='search'){
    if(!v)return fail('Choose a pharmacy, enter one yourself or choose “No preferred pharmacy.”','pharm')
  }else if(!String(v||'').trim()){
    if(!f.optional)return fail(t==='radio'||t==='select'?'Please choose one option.':'Enter '+f.label.toLowerCase()+'.')
  }else if(t==='tel'&&(!/^[+0-9 ().-]+$/.test(v)||!/^1?\d{10}$/.test(v.replace(/\D/g,''))))return fail('Use a 10-digit phone number, such as 313-555-0143.')
  else if(t==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return fail('Enter an email like sample@example.org.')
}
function sectionError(i){return allowed(sections[i]).map(issue).find(Boolean)}
function clearError(key){
  const box=$('#wrap-'+key)
  if(!box)return
  box.classList.remove('bad');$('#err-'+key).textContent=''
  $$('[aria-invalid]',box).forEach(el=>{
    el.removeAttribute('aria-invalid')
    const old=el.dataset.describe
    if(old)el.setAttribute('aria-describedby',old)
    else el.removeAttribute('aria-describedby')
    delete el.dataset.describe
  })
  if($('#error'))$('#error').textContent=''
}
function markChange(key){
  changed=true;completed.delete(step)
  clearError(key)
}
function showProblem({key,msg,target},move=true){
  const box=$('#wrap-'+key)
  if(!box)return
  box.classList.add('bad')
  $('#err-'+key).textContent=msg
  const el=(target&&$('#'+target))||$('input,select,textarea,button',box)
  if(el){
    if(!el.hasAttribute('aria-invalid'))el.dataset.describe=el.getAttribute('aria-describedby')||''
    el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',(el.dataset.describe+' err-'+key).trim())
    if(move){if(document.activeElement===el)say(msg);focusEl(el,'center')}
  }
}
function handle(e){
  const el=e.target,data=el.dataset
  const key=el.closest('[data-key]')?.dataset.key
  if(el.id==='pharm'){pharmacies();return}
  if(!key)return
  markChange(key)
  if(data.date){updateDob(el);return}
  if(data.status){
    const list=a[key]?.entries||[]
    a[key]={status:el.value,entries:list.length?list:[newEntry()]}
    updateEntries(key)
    say(el.value==='listed'?'Choose from the list below.':'Selection saved.')
    return
  }
  if(data.course!==undefined){
    const r=a.personal.entries[Number(data.index)],c=r.courses[Number(data.course)],p=data.courseProp
    c[p]=el.value
    if(p==='name'){
      if(el.value!=='Other')c.custom=''
      updateEntries('personal',el.id)
    }
    return
  }
  if(data.health){
    const r=a[key].entries[Number(data.index)],prop=data.prop
    r[prop]=el.value
    if(el.tagName==='SELECT'&&(prop==='choice'||prop==='detail'&&healthDefs[key].details||prop==='abStatus'||prop==='frequency')){
      if(prop==='choice'&&el.value!=='Other')r.custom=''
      if(prop==='detail'&&el.value!=='Other')r.detailCustom=''
      if(prop==='abStatus'){if(el.value==='Yes'){if(!r.courses?.length)r.courses=[newCourse()]}else r.courses=[]}
      if(prop==='frequency'&&!['As needed','Other'].includes(el.value))r.frequencyNote=''
      const active=el.id
      updateEntries(key,active)
    }
    return
  }
  if(!data.answer)return
  a[data.answer]=el.type==='checkbox'?el.checked:el.value
  if(questions[key].type==='person')$$('button',$('#wrap-'+key)).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===el.value)))
  syncVisibility()
  if(questions[key].type==='radio'&&fileNames[key]&&el.value==='Yes')say('You can now bring a copy, take a photo or attach a file.')
}
function nextField(e){
  if(e.key!=='Enter'||e.isComposing||e.target.closest('button,a')||(e.shiftKey&&e.target.tagName==='TEXTAREA'&&e.target.rows>1))return
  e.preventDefault()
  const el=e.target,k=el.closest('[data-key]')?.dataset.key
  if(!k)return
  const group=$('#wrap-'+k)
  const fields=$$('input,select,textarea,button,a',e.currentTarget).filter(t=>!t.disabled&&t.getClientRects().length)
  const next=fields.slice(fields.indexOf(el)+1).find(t=>!(t.type==='radio'&&t.name===el.name)&&
    (!t.matches('button')||t.type==='submit'||t.dataset.act?.startsWith('pharmacy:')||t.dataset.act?.startsWith('photo:')))
  if(!group.contains(next)){
    const err=issue(questions[k])
    if(err){showProblem(err);return}
  }
  focusEl(next)
}
// Summary and text export share one visibility policy. These demo views are not access controls.
function fileVisible(key){return currentRecord().role!==1||key.startsWith('card')}
function answerText(f,inline=false){
  const {a,files}=currentRecord()
  const {key:k,type:t}=f
  if(t==='dob')return dobText(a.dob)
  if(t==='health')return historyText(k,a[k])
  if(t!=='attach')return String(a[k]||'').trim()
  const key=k.slice(0,-4),items=files[key]||[],canSee=fileVisible(key)
  return [
    items.length?canSee?(inline?'':items.map(d=>d.name).join(', ')):items.length+(items.length===1?' file provided':' files provided'):'',
    a[key+'Later']?'Bringing a copy or providing it later':'',
    key==='lab'&&a.link?(canSee?'Results link for review · '+a.link:'Link provided'):''
  ].filter(Boolean).join('\n')
}
function summaryFields(i){
  const {a}=currentRecord()
  return sections[i].fields.filter(f=>visible(f,a)&&(!f.optional||answerText(f)||i===6))
}
function missingText(){
  const {a}=currentRecord()
  const missing=records.filter(k=>a[k+'Later']||a[k]==='No'&&(k==='lab'||k==='letter'&&a.visit==='Doctor referral'||k==='discharge'&&a.visit==='Hospital follow-up')).map(k=>fileNames[k])
  return missing.length?missing.join(', '):'No outstanding records reported.'
}
function priority(){
  const {a}=currentRecord()
  return [['Reason for visit',a.visit],['Patient’s words',a.reason||'No additional note'],['Duration',a.duration],
    ['Allergies',historyText('allergy',a.allergy)],['Conditions and antibiotic history',historyText('personal',a.personal)],['Other medications and use',historyText('meds',a.meds)]]
}
const chunkName=i=>i==='priority'?'Visit at a glance':i==='followup'?'Record follow-up':sections[i].name
function chunkText(i){
  if(i==='followup')return chunkName(i)+'\n'+missingText()
  const rows=i==='priority'?priority():summaryFields(i).map(f=>[f.label,answerText(f)||'No answer'])
  return chunkName(i)+'\n'+rows.map(([l,v])=>l+(l.endsWith('?')?' ':': ')+v.replaceAll('\n','\n  ')).join('\n')
}
function actions(i){
  const name=chunkName(i)
  return '<div class="row">'+btn('copy:'+i,'Copy text',{icon:'copy',cls:'outline',aria:'Copy text for '+name})+
    btn('download:'+i,'Download .txt',{icon:'download',cls:'outline',aria:'Download .txt for '+name})+'</div>'
}
function card(i,body,edit=false,attention=false){
  const name=chunkName(i)
  return '<section class="summary'+(i==='priority'?' lead-card':'')+'" aria-labelledby="card-'+i+'"><div class="card-head"><h2 id="card-'+i+'">'+esc(name)+'</h2>'+
    (edit?btn('edit:'+i,attention?'Finish section':'Edit',{icon:'edit',cls:'outline',aria:(attention?'Finish ':'Edit ')+name}):actions(i))+
    '</div><div role="status" class="export-feedback" id="status-'+i+'"></div>'+body+'</section>'
}
const pair=(label,html)=>'<div class="pair"><dt>'+esc(label)+'</dt><dd>'+html+'</dd></div>'
function summary(i,edit=false){
  const error=edit&&sectionError(i)
  const html=summaryFields(i).map(f=>{
    const id=f.key.slice(0,-4)
    const filesHTML=f.type==='attach'&&fileVisible(id)?attachments(id,false):''
    const value=answerText(f,true)
    return pair(f.label,filesHTML+(value?esc(value):filesHTML?'':issue(f)?'<span class="incomplete">Answer needed</span>':'No answer'))
  }).join('')
  return card(i,'<dl>'+html+'</dl>',edit,error)
}
async function exportChunk(i,copy){
  const value=(preview?'ClinBrief · Fictional demo record\n':'')+chunkText(i),status=$('#status-'+i)
  if(copy){
    try{
      await navigator.clipboard.writeText(value)
      status.textContent='Copied to clipboard.'
    }catch{
      if(!status.isConnected)return
      openModal('Copy '+chunkName(i),'<p>Automatic copying is unavailable. Select this text and use Copy on your device.</p><label for="copyText" class="label">Section text</label><textarea id="copyText" readonly rows="9">'+esc(value)+'</textarea>')
      $('#copyText').focus();$('#copyText').select()
    }
  }else{
    const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url;a.download='clinbrief-'+chunkName(i).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.txt'
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
    status.textContent='Download requested.'
  }
}
function review(){
  const incomplete=sections.slice(0,7).map((s,i)=>sectionError(i)?i:-1).filter(i=>i>=0)
  return (incomplete.length?'<div class="box warn"><h2>Some answers are missing</h2><p>'+incomplete.map(i=>sections[i].name).join(' · ')+'</p>'+btn('edit:'+incomplete[0],'Finish '+sections[incomplete[0]].name,{cls:'outline'})+'</div>':'')+
    sections.slice(0,7).map((s,i)=>summary(i,true)).join('')
}
function practice(){
  const {a,role,sent,reviewed}=currentRecord()
  if(!sent)return '<article class="sheet success"><h1 id="pageTitle" tabindex="-1">No intake submitted yet</h1><p>Answers appear here after the patient form is filled in and submitted.</p><div class="row">'+btn('signout','Go to the patient form',{cls:'primary'})+'</div></article>'
  const clinical=role===2
  const privateRequest=a.help==='Yes'||sections[6].fields.some(f=>a[f.key]===priv)
  const overview=clinical?'<dl>'+priority().map(([l,v])=>pair(l,esc(v))).join('')+'</dl>':''
  return '<article class="sheet practice"><h1 id="pageTitle" tabindex="-1">'+esc(a.name)+'</h1>'+
    '<p>'+esc(a.visit)+'. Born '+esc(dobText(a.dob))+'. Sent by the patient '+esc(sentText())+'. '+demoText('Patient-reported demo record.')+'</p>'+
    (a.interpreter==='Yes'?'<div class="box warn"><b>Interpreter requested</b> · '+esc(a.language==='Other'?a.lang:a.language)+'</div>':'')+
    (clinical?(privateRequest?'<div class="box warn">The patient asked to speak privately.</div>':'')+
      card('priority',overview)+'<div class="row compact">'+btn('reviewed',reviewed?'Reviewed · Undo':'Mark as reviewed',{cls:'primary',icon:'check',attrs:'aria-pressed="'+reviewed+'"'})+'</div>':'')+
    card('followup','<div class="detail">'+esc(missingText())+'</div>')+
    (clinical?[3,0,5,6,4,1]:[1,2,4,5]).map(i=>summary(i)).join('')+'</article>'
}
function signInPage(){
  return '<article class="sheet signin"><h1 id="pageTitle" tabindex="-1">Staff sign in</h1><p class="lead">'+demoText('Front desk and physicians have separate logins.')+'</p>'+
    '<form id="signin" novalidate><label class="label" for="username">Username</label><input id="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false">'+
    '<label class="label" for="password">Password</label><input id="password" type="password" autocomplete="current-password">'+
    '<div id="signError" class="error" role="alert"></div><button type="submit" class="primary">Sign in</button></form>'+
    (sent?'<div class="demo-entry">'+btn('bypass','BYPASS Sign-in (DEMO ONLY)',{cls:'outline',attrs:'aria-describedby="previewHint"'})+
    '<p id="previewHint">'+demoText('See the intake you sent in both staff views.')+'</p></div>':'')+'</article>'
}
function signInSubmit(e){
  e.preventDefault()
  const user=$('#username'),pass=$('#password'),name=user.value.trim().toLowerCase()
  const empty=[user,pass].find(el=>!el.value.trim())
  const account=Object.hasOwn(staff,name)?staff[name]:null
  if(!empty&&account?.password===pass.value){signing=false;role=account.role;render();return}
  $('#signError').textContent=empty?'Enter your username and password.':'That username and password don’t match. Try again.'
  for(const el of [user,pass]){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','signError')}
  if(!empty)pass.value=''
  focusEl(empty||pass)
}
function receipt(){
  return '<article class="sheet success"><span class="chip">'+icon('check')+'</span><h1 id="pageTitle" tabindex="-1">Your intake has been sent</h1><p>Sent '+esc(sentText())+'. The front desk and physician views now show your answers. '+demoText('No information was sent to a clinic.')+'</p><div class="row">'+btn('signin','See what staff receive',{cls:'primary'})+btn('reset','Start over',{cls:'outline'})+'</div></article>'
}
function steps(){
  return sections.map((s,i)=>{
    const active=step===i,done=completed.has(i)||i===6&&allowed(s).some(f=>a[f.key])
    return '<button type="button" data-act="step:'+i+'" class="step '+(done?'done':'')+'" '+(active?'aria-current="step"':'')+'>'+
      '<span class="num" aria-hidden="true">'+(done&&!active?icon('check'):i+1)+'</span><span class="sr">Step '+(i+1)+(done?', complete':'')+'. </span><span>'+s.name+'</span></button>'
  }).join('')
}
function patient(){
  const section=current(),groups=activeGroups(),isReview=step===7
  const short=prefs.short&&!isReview
  const first=!step&&(!short||!part),middle=short&&part<groups.length-1
  const heading=section.heading+(short?'<span class="sr"> Topic '+(part+1)+' of '+groups.length+'. '+esc(groups[part].title||groups[part].fields[0].label)+'</span>':'')
  const progress='<div class="topline"><span class="counter">Step '+(step+1)+' of 8</span><div class="progress" aria-hidden="true">'+sections.map((_,i)=>'<span class="'+(i<=step?'fill':'')+'"></span>').join('')+'</div>'+btn('steps','Steps',{cls:'mobile-steps outline',icon:'steps',attrs:'aria-haspopup="dialog"'})+'</div>'
  const fields=(short?[groups[part]]:section.groups).map(g=>
    '<section class="group">'+(g.title?'<h2 class="part">'+g.title+'</h2>':'')+g.fields.map(field).join('')+'</section>').join('')
  return '<div class="layout"><aside><div class="tracker"><h2>Visit checklist</h2><p>Infectious Disease Clinic</p></div><nav class="steps" aria-label="Intake sections">'+steps()+'</nav></aside>'+
    '<article class="sheet">'+progress+'<h1 tabindex="-1" id="pageTitle">'+heading+'</h1>'+
    '<p class="lead">'+(short&&part>0&&step!==6?'':section.desc)+'</p>'+
    (short?'<p class="counter" id="topic">Topic '+(part+1)+' of '+groups.length+'</p>':'')+
    (step===3&&(!short||part===0)?portalBox():'')+
    '<form id="intake" novalidate autocomplete="off">'+(isReview?review():fields)+
    '<div id="error" role="alert"></div><div class="bottom">'+
    (!first&&!editing||short&&part>0?btn('back','Back',{cls:'outline'}):'')+
    (editing&&(!short||part===0)?btn('step:7','Back to review',{cls:'outline'}):'')+
    (first&&!editing?btn('topicView',short?'Show full sections':'One topic at a time',{cls:'plain topic-toggle'}):'')+
    (step===6&&!editing?btn('skip','Skip this section',{cls:'plain'}):'')+
    '<button class="primary" type="submit">'+(isReview?'Submit demo intake':editing&&!middle?'Save and review':'Continue')+'</button></div></form></article></div>'
}
function render(focus=true){
  const viewing=!!preview||!!role
  $('#tabs').innerHTML=preview?['Front desk','Physician'].map((label,i)=>
    btn('staffPreview:'+(i+1),label,{attrs:'aria-pressed="'+(preview.role===i+1)+'"'})).join(''):
    signing?'':role?'<span class="tab">'+viewNames[role]+'</span>':btn('view:0','Patient intake',{attrs:'aria-pressed="true"'})+btn('signin','Practice view',{attrs:'aria-pressed="false"'})
  $('#tabs').hidden=$('#brand').hidden=signing
  $('#goBack').hidden=!signing
  $('#signIn').hidden=signing||viewing
  $('#signOut').hidden=!role
  $('#exitPreview').hidden=!preview
  $('#demoActions').hidden=signing||viewing
  main.innerHTML=signing?signInPage():viewing?practice():sent?receipt():patient()
  $('#signin')?.addEventListener('submit',signInSubmit)
  if($('#intake')){
    if(step<7)syncVisibility()
    pharmacies()
    $('#intake').addEventListener('input',handle)
    $('#intake').addEventListener('keydown',nextField)
    $('#intake').addEventListener('submit',submit)
  }
  if(focus)titleFocus(signing||viewing)
}
function go(i,edit=false,topic=0){
  step=i;editing=edit;part=topic
  if(step<7)part=Math.min(part,activeGroups().length-1)
  render()
}
function submit(e){
  e.preventDefault()
  if(step===7){
    for(let i=0;i<7;i++){
      const first=sectionError(i)
      if(first){editSection(i);showProblem(first);return}
    }
    sent=true;sentAt=new Date();render();return
  }
  const problems=pageFields().map(issue).filter(Boolean)
  if(problems.length){
    problems.forEach((problem,i)=>showProblem(problem,i===0))
    if(problems.length>1)$('#error').textContent='Please check the '+problems.length+' highlighted answers.'
    return
  }
  if(prefs.short&&part+1<activeGroups().length){go(step,editing,part+1);return}
  const missing=sectionError(step)
  if(missing){editSection(step);showProblem(missing);return}
  completed.add(step);go(editing?7:step+1)
}
function editSection(i){
  const first=sectionError(i)
  const pos=prefs.short&&first?activeGroups(i).findIndex(g=>g.fields.some(f=>f.key===first.key)):0
  go(i,true,Math.max(0,pos))
}
function openModal(title,html){
  if(!modal.open)prevFocus=document.activeElement
  modal.innerHTML='<div class="spread"><h2 id="dialogTitle" tabindex="-1">'+esc(title)+'</h2>'+btn('cancel','Close',{icon:'close',cls:'plain'})+'</div><div class="dialogbody">'+html+'</div>'
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  $('#dialogTitle').focus()
}
function closeModal(){
  modal.close();modal.innerHTML=''
  if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()})
function applyDisplay(){
  document.documentElement.dataset.size=prefs.size
  document.documentElement.dataset.contrast=String(prefs.contrast)
}
function showDisplay(){
  const sizeOptions=[['regular','Standard'],['large','Large'],['extra','Extra large']]
  openModal('Text size & display','<fieldset><legend>Choose a text size</legend><div class="choices">'+
    sizeOptions.map(([v,l])=>radio('size',v,l,prefs.size===v)).join('')+'</div></fieldset>'+
    checkbox('contrast','Higher contrast','Make text and outlines stand out more.',prefs.contrast)+
    checkbox('short','One topic at a time','Break long sections into shorter screens. Your answers stay in this tab.',prefs.short)+
    '<div class="box"><h3 id="example">Sample text</h3><p>Your answers can be changed before you finish.</p></div>'+
    '<div class="row">'+btn('apply','Apply settings',{cls:'primary'})+btn('cancel','Cancel',{cls:'outline'})+'</div>')
  const example=$('#example').parentElement
  // Show the selected font at its actual size relative to the user's browser settings.
  const update=()=>{
    example.dataset.example=$('[name="size"]:checked').value
    example.dataset.strong=String($('#contrast').checked)
  }
  $$('input',modal).forEach(el=>el.addEventListener('change',update));update()
}
function applySettings(){
  prefs.size=$('[name="size"]:checked').value;prefs.contrast=$('#contrast').checked
  const newMode=$('#short').checked
  const different=prefs.short!==newMode
  prefs.short=newMode
  closeModal();applyDisplay()
  if(different&&step<7){
    part=0
    if(newMode&&step!==3){
      const err=sectionError(step)
      if(err)part=Math.max(0,activeGroups().findIndex(g=>g.fields.some(f=>f.key===err.key)))
    }
  }
  render(false);titleFocus(true);say('Display settings applied. Your answers have been kept.')
}
function help(){
  if(preview){
    openModal('Staff preview','<p>'+demoText('Both views show the intake you sent. Switch between Front desk and Physician to compare them.')+'</p>'+
      '<p>'+demoText('Choose Exit demo, then Back to return to your intake.')+'</p><div class="row">'+btn('cancel','Done',{cls:'primary'})+'</div>')
    return
  }
  openModal('Help with this demo','<p>'+demoText('Use made-up information and files only. This form is for practice. Refreshing or closing the tab clears your work.')+'</p>'+
    '<h3>Make the form easier to read</h3><p>Choose a larger text size, stronger contrast or a shorter form view.</p>'+btn('display','Text size & display',{cls:'outline'})+
    '<h3>Move through the form</h3><p>Tap an answer, then Continue. Back lets you change an earlier answer. Use the checklist or Steps to jump to a section.</p>'+
    '<h3>Using a keyboard</h3><p>Use Tab to move between fields. Use the arrow keys to change a choice and Space to select it. Enter moves to the next field. Shift + Enter adds a new line in a note.</p>'+
    '<h3>Try the sample case</h3><p>'+demoText('Load a fictional intake to review, edit and submit.')+' After you submit, choose Staff sign in to see what the front desk and physician receive.</p><div class="row">'+btn('sample','Load sample case',{cls:'outline'})+btn('cancel','Done',{cls:'primary'})+'</div>')
}
function start(sample){
  for(const k in fileNames)clearFiles(k)
  backup=null;provider='';portalChoice='MyChart';reviewed=false;sent=false;sentAt=null;preview=null;yearList=false;role=0
  if(sample)loadSampleFiles(files)
  changed=sample;a=sample?sampleData():{};completed=new Set(sample?[0,1,2,3,4,5,6]:[])
  go(sample?7:0);if(!sample)window.scrollTo(0,0)
}
function requestStart(sample){
  if(modal.open)closeModal()
  if(!changed){start(sample);return}
  openModal(sample?'Load the sample case?':'Start over?', '<p>This will clear all answers and attachments in this tab. Your display settings will stay the same.</p><div class="row">'+btn('cancel','Keep my answers',{cls:'outline'})+btn(sample?'startSample':'clear',sample?'Replace with sample':'Clear answers',{cls:'primary'})+'</div>')
}
function stepBack(){
  if(prefs.short&&part>0){go(step,editing,part-1);return}
  if(step>0)go(step-1,false,prefs.short?activeGroups(step-1).length-1:0)
}
function moveTo(i){
  if(modal.open)closeModal()
  if(i===step){titleFocus();return}
  if(step<7&&!sectionError(step))completed.add(step)
  go(i,(step===7||editing)&&i!==7)
}
function removeEntry(k,i){
  const r=a[k]
  r.entries.splice(i,1)
  if(!r.entries.length){
    r.status=''
    $$('input[data-status="'+k+'"]').forEach(el=>el.checked=false)
  }
  updateEntries(k)
  focusEl($('#'+k+'-'+Math.min(i,r.entries.length-1)+'-choice')||$('input[data-status="'+k+'"]'))
  markChange(k);say('Entry removed.')
}
function action(button){
  const [cmd,k,n,m]=button.dataset.act.split(':')
  switch(cmd){
    case 'help':help();break
    case 'display':showDisplay();break
    case 'apply':applySettings();break
    case 'topicView':
      prefs.short=!prefs.short
      go(0)
      say(prefs.short?'Showing one topic at a time.':'Showing full sections.')
      break
    case 'cancel':closeModal();break
    case 'steps':openModal('Visit checklist','<nav aria-label="Intake sections">'+steps()+'</nav>');break
    case 'step':moveTo(Number(k));break
    case 'edit':editSection(Number(k));break
    case 'back':stepBack();break
    case 'skip':completed.add(6);go(7);break
    case 'view':case 'signout':role=0;signing=false;render();if(cmd==='signout')say('Signed out.');break
    case 'signin':if(!role&&!preview){signing=true;render()}break
    case 'bypass':openStaffPreview();break
    case 'exitPreview':exitStaffPreview();break
    case 'staffPreview':
      if(preview&&(k==='1'||k==='2')){
        preview.role=Number(k)
        render(false)
        $('#tabs [aria-pressed=true]').focus({preventScroll:true})
        say(viewNames[preview.role]+' for '+a.name)
      }
      break
    case 'sample':requestStart(true);break
    case 'reset':requestStart(false);break
    case 'startSample':case 'clear':closeModal();start(cmd==='startSample');break
    case 'reviewed':{
      reviewed=!reviewed
      button.innerHTML=icon('check')+(reviewed?'Reviewed · Undo':'Mark as reviewed')
      button.setAttribute('aria-pressed',String(reviewed));break
    }
    case 'copy':case 'download':exportChunk(/^\d+$/.test(k)?Number(k):k,cmd==='copy');break
    case 'yearMode':
      yearList=!yearList
      if(yearList&&!years.includes(a.dob.year))a.dob.year=''
      $('#wrap-dob').outerHTML=field(questions.dob)
      focusEl($('#year'));break
    case 'person':
      a[k]=n;$('#'+k).value=n;updateReadout($('#'+k))
      $$('button',$('#wrap-'+k)).forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
      markChange(k);break
    case 'pharmacy':
      a.pharm=directory[k]?.join(' · ')||(Number(k)===directory.length?manual:'No preferred pharmacy')
      markChange('pharm');syncVisibility();pharmacies()
      focusEl(a.pharm===manual?$('#rx0'):$('[data-act="pharmacy:'+k+'"]'));break
    case 'add':
      a[k].entries.push(newEntry());markChange(k)
      updateEntries(k,k+'-'+(a[k].entries.length-1)+'-choice')
      say('Added a new '+healthDefs[k].single+'.');break
    case 'remove':removeEntry(k,Number(n));break
    case 'addAb':{
      const condition=a.personal.entries[Number(n)]
      condition.courses.push(newCourse());markChange('personal')
      updateEntries('personal','personal-'+n+'-ab-'+(condition.courses.length-1)+'-name')
      say('Added an antibiotic for condition '+(Number(n)+1)+'.');break
    }
    case 'removeAb':{
      const condition=a.personal.entries[Number(n)]
      if(condition.courses.length>1)condition.courses.splice(Number(m),1)
      markChange('personal')
      updateEntries('personal','personal-'+n+'-ab-'+Math.min(Number(m),condition.courses.length-1)+'-name')
      say('Antibiotic removed.');break
    }
    case 'portal':portalStart();break
    case 'preview':portalPreview();break
    case 'import':confirmImport();break
    case 'undoImport':
      openModal('Undo the sample import?','<p>The categories you imported will go back to their previous answers. Edits to those categories since the import will be cleared.</p><div class="row">'+btn('cancel','Keep changes',{cls:'outline'})+btn('undo','Undo import',{cls:'primary'})+'</div>');break
    case 'undo':closeModal();undoImport();break
    case 'manual':
      if(modal.open)closeModal()
      focusEl($('#wrap-personal input:checked')||$('#wrap-personal input'),'center')
      say('Choose the medical conditions that apply.');break
    case 'photo':case 'file':pickFile(k,cmd==='photo',n===undefined?undefined:Number(n));break
    case 'delete':
      URL.revokeObjectURL(files[k][n].url);files[k].splice(Number(n),1);markChange(k+'File')
      $('#files-'+k).innerHTML=attachments(k,true);focusEl($('[data-act="file:'+k+'"]'));say('Attachment removed.');break
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]')
  if(b)action(b)
})
for(const event of ['input','change','focusout']){
  document.addEventListener(event,e=>updateReadout(e.target),true)
}
window.addEventListener('pageshow',()=>$$('.fitted > :first-child').forEach(updateReadout))
applyDisplay()
render(false)
