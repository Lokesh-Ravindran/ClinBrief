'use strict'
// Every demo-only sentence goes through demoText, so it is red and easy to find when the demo ends.
const demoText=t=>'<span class="demo-text">'+t+'</span>'
// All example names, addresses and contact details are fictional.
const directory=[
  ['Harbor Demo Pharmacy','10 Sample Ave, Detroit, MI 48201','313-555-0101'],
  ['Maple Demo Pharmacy','12 Example St, Detroit, MI 48202','313-555-0102'],
  ['Park Demo Pharmacy','25 Fiction Dr, Dearborn, MI 48124','313-555-0103']
]
const plans=['Aetna','Blue Cross Blue Shield','Blue Care Network','Cigna','Humana','Medicaid','Medicare','Priority Health','UnitedHealthcare','Other']
const months=['January','February','March','April','May','June','July','August','September','October','November','December']
const pad=n=>String(n).padStart(2,'0')
const years=Array.from({length:new Date().getFullYear()-1899},(_,i)=>String(new Date().getFullYear()-i))
const daysInMonth=(m,y='2000')=>m?new Date(Number(y)||2000,Number(m),0).getDate():0
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
const dobText=d=>d?.month&&d?.day&&d?.year?months[Number(d.month)-1]+' '+Number(d.day)+', '+d.year:''
function dobError(d={}){
  if(!d.month)return ['month','Choose the month you were born.']
  if(!d.day||Number(d.day)>daysInMonth(d.month))return ['day','Choose a day in '+months[Number(d.month)-1]+'.']
  if(!years.includes(d.year))return ['year','Enter a four-digit year from 1900 to '+years[0]+'.']
  if(Number(d.day)>daysInMonth(d.month,d.year))return ['year','February 29 does not occur in '+d.year+'. Check the day and year.']
  if(d.year+'-'+pad(d.month)+'-'+pad(d.day)>today())return ['year','Your birth date must be today or earlier.']
}
const commonConditions=['High blood pressure','Diabetes type 1','Diabetes type 2','Asthma','COPD','Heart disease','Kidney disease','Liver disease','Cancer','HIV','Hepatitis B','Hepatitis C','Tuberculosis','Autoimmune condition','Other']
const healthDefs={
personal:{single:'condition',label:'Condition',items:commonConditions,none:'No known conditions'},
surgery:{single:'procedure',label:'Procedure',items:['Appendix removal','Gallbladder removal','Hernia repair','Knee surgery','Hip surgery','Heart surgery','C-section','Hysterectomy','Tonsillectomy','Other'],none:'No prior surgeries',detailLabel:'Approximate year (optional)',detailType:'year'},
family:{single:'family history entry',label:'Condition',items:commonConditions,none:'No known family history',detailLabel:'Family member / relationship (optional)',details:['Mother','Father','Sibling','Child','Grandparent','Other','Unsure']},
meds:{single:'medication',label:'Medication',items:['Acetaminophen','Ibuprofen','Naproxen','Aspirin','Amlodipine','Atorvastatin','Insulin','Lisinopril','Losartan','Metformin','Omeprazole','Prednisone','Albuterol','Levothyroxine','Other'],none:'No other medications',detailLabel:'Dose or strength (optional)'},
allergy:{single:'allergy',label:'Allergen or substance',items:['Penicillin','Amoxicillin','Sulfonamide antibiotics','Cephalosporins','Aspirin','Ibuprofen','Latex','Peanuts','Tree nuts','Shellfish','Eggs','Milk','Adhesive','Other'],none:'No known allergies',detailLabel:'Reaction',details:['Rash','Hives','Swelling','Breathing difficulty','Nausea or vomiting','Skin irritation','Other','Unsure']}
}
const healthKeys=['personal','surgery','family','allergy','meds']
const antibioticNames=['Amoxicillin','Amoxicillin-clavulanate','Azithromycin','Cephalexin','Ciprofloxacin','Clindamycin','Doxycycline','Metronidazole','Trimethoprim-sulfamethoxazole','Other','Not sure']
const medFrequencies=['Once a day','Twice a day','Three times a day','Four times a day','As needed','Weekly','Other','Not sure']
const newCourse=()=>({name:'',custom:'',dates:''})
const newEntry=()=>({choice:'',custom:'',detail:'',detailCustom:'',abStatus:'',courses:[],reason:'',frequency:'',frequencyNote:''})
function antibioticText(r){
  if(r.abStatus!=='Yes')return r.abStatus||'Not answered'
  return (r.courses||[]).map(c=>(c.name==='Other'?c.custom:c.name==='Not sure'?'Name unknown':c.name||'Name not recorded')+(c.dates?' — '+c.dates:'')).join('; ')||'Name not recorded'
}
function entryText(k,r){
  const name=r.choice==='Other'?r.custom:r.choice,detail=healthDefs[k].details&&r.detail==='Other'?r.detailCustom:r.detail
  const label=name||'Not specified'
  if(k==='personal')return label+' · Antibiotics: '+antibioticText(r)
  if(k==='meds')return [label,detail?'Dose: '+detail:'',r.reason?'Reason: '+r.reason:'',r.frequency?'Frequency: '+r.frequency:'',r.frequencyNote?'Use details: '+r.frequencyNote:''].filter(Boolean).join(' · ')
  return label+(detail?' — '+detail:(k==='allergy'?' — Reaction not specified':''))
}
function rec(status,entries=[]){return {status,entries:entries.map(x=>({...newEntry(),...x}))}}
function sampleHistory(){return {
personal:rec('listed',[{choice:'High blood pressure',abStatus:'No'},{choice:'Other',custom:'Infection treated during hospital stay',abStatus:'Yes',courses:[{name:'Not sure',custom:'',dates:'Finished Dec 17'}]}]),
surgery:rec('listed',[{choice:'Knee surgery',detail:'2021'}]),
family:rec('listed',[{choice:'Diabetes type 2',detail:'Mother'}]),
meds:rec('listed',[{choice:'Lisinopril',frequency:'Not sure'},{choice:'Ibuprofen',reason:'Headaches',frequency:'As needed',frequencyNote:'1–2 times a day on days used'}]),
allergy:rec('listed',[{choice:'Penicillin',detail:'Rash'},{choice:'Latex',detail:'Skin irritation'}])
}}
const yes=['Yes','No'], unsure='Not sure', priv='Discuss privately', skip='Prefer not to answer', manual='Enter manually'
const records=['lab','letter','discharge','extra']
const fileNames={lab:'Lab results',letter:'Referral letter',discharge:'Discharge summary',extra:'Other records',card:'Primary insurance card',card2:'Secondary insurance card'}
const questions={}
function q(key,label,type,props={}){
  const row={key,label,type,...props}
  if(Array.isArray(type)){row.options=type;row.type='radio'}
  questions[key]=row
  return row
}
const group=(title,...fields)=>({title,fields})
const when=(key,value)=>s=>s[key]===value
const text=(key,label,props)=>q(key,label,'text',props)
const select=(key,label,options,props)=>q(key,label,'select',{options,...props})
const doc=(key,label,cond)=>[
  q(key,label,yes,{when:cond}),
  q(key+'File',fileNames[key],'attach',{when:when(key,'Yes')})
]
function coverage(suffix,title,match){
  return group(title+' coverage',
    select('plan'+suffix,title+' insurance provider',plans,{when:match}),
    text('custom'+suffix,'Name of insurance company',{when:when('plan'+suffix,'Other')}),
    text('member'+suffix,'Member ID',{when:match}),
    text('group'+suffix,'Group number',{when:match,optional:true}),
    ...doc('card'+suffix,'Do you have your '+title.toLowerCase()+' insurance card?',match))
}
const sections=[
  {name:'Your visit',heading:'What brings you in?',desc:'Choose the main reason for your visit today.',groups:[
    group('',q('visit','Reason for visit',['New concern','Hospital follow-up','Doctor referral','Follow-up visit'],{icons:['chat','hospital','referral','calendar'],legendHidden:true}),
    text('hospital','Hospital name and approximate discharge date',{when:when('visit','Hospital follow-up'),hint:'If you don’t remember the date, enter what you know.'})),
    group('',q('duration','When did this concern start?',['Less than a week ago','1–4 weeks ago','Over a month ago','Unsure or not applicable'])),
    group('',q('reason','What would you like the doctor to know?','area',{optional:true,placeholder:'You can describe your symptoms or ask a question.'}))
  ]},
  {name:'Personal details',heading:'About you',desc:demoText('Use a made-up name, date of birth and contact details.'),groups:[
    group('',text('name','Full name'),q('dob','Date of birth','dob'),select('gender','Gender',['Female','Male','Nonbinary','Self-describe',skip]),text('identity','How do you describe your gender?',{when:when('gender','Self-describe')})),
    group('Language',select('language','Preferred language',['English','Arabic','Bengali','Chinese','French','Hindi','Polish','Spanish','Urdu','Other']),text('lang','Which language?',{when:when('language','Other')}),q('interpreter','Would you like an interpreter?',yes)),
    group('Your preferred contact',q('phone','Your phone number','tel',{demo:true,hint:'Use a 10-digit example, such as 313-555-0143.'}),q('kind','Phone type',['Mobile','Home']),q('contact','How may the clinic contact you?',['Phone call','Text','Email','No contact','Discuss in person']),
      q('remind','How would you like appointment reminders?',['Phone call','Text','Email','No reminders'],{when:s=>!!s.contact&&!['No contact','Discuss in person'].includes(s.contact)}),
      q('email','Your email address','email',{when:s=>s.contact==='Email'||s.remind==='Email'})),
    group('Emergency contact',q('em','Would you like to add someone to contact in an emergency?',yes),text('ename','Emergency contact name',{when:when('em','Yes')}),text('relation','Relationship to you',{when:when('em','Yes')}),q('ephone','Emergency contact phone number','tel',{when:when('em','Yes')}))
  ]},
  {name:'Insurance',heading:'Insurance details',desc:'Choose how you plan to pay for this visit.',groups:[
    group('',q('pay','Coverage',['Insured','Self-pay',unsure])),
    coverage('','Primary',when('pay','Insured')),
    group('',q('second','Do you have secondary insurance?',yes,{when:when('pay','Insured')})),
    coverage('2','Secondary',when('second','Yes'))
  ]},
  {name:'Health history',heading:'Your health history',desc:demoText('Choose a sample import or fill in the lists below.'),groups:[
    ...[['personal','Medical conditions'],['surgery','Past surgeries or procedures'],['family','Family medical history'],['allergy','Allergies and reactions'],['meds','Other medications and use']].map(([key,label])=>group('',q(key,label,'health',key==='meds'?{hint:'Include prescription medicines, over-the-counter medicines, vitamins and supplements. Record how you actually take them.'}:{})))
  ]},
  {name:'Care team',heading:'Your care team',desc:'If you don’t have a doctor or you’re unsure, choose the option below the name.',groups:[
    group('',q('pcp','Primary care doctor','person'),q('ref','Referring doctor and practice','person'),text('other','Other specialists',{optional:true})),
    group('Pharmacy',q('pharm','Preferred pharmacy','search'),text('rx0','Pharmacy name',{when:when('pharm',manual)}),text('rx1','Pharmacy address',{when:when('pharm',manual)}),q('rx2','Pharmacy phone','tel',{when:when('pharm',manual)}))
  ]},
  {name:'Documents',heading:'Your documents',desc:demoText('Use sample files only.')+' You can bring paper copies to your visit.',groups:[
    group('',...doc('lab','Do you have lab results for this visit?'),text('source','Where were your lab tests done?',{optional:true,when:when('lab','No')})),
    group('',...doc('letter','Do you have a referral letter?')),
    group('',...doc('discharge','Do you have a hospital discharge summary?')),
    group('',...doc('extra','Do you have other records to share?')),
    group('',text('facility','Where can staff ask for missing records?',{optional:true,when:s=>records.slice(0,3).some(k=>s[k]==='No'||s[k+'Later'])}))
  ]},
  {name:'Daily life',heading:'Daily life and support',desc:'These questions are optional. You may skip them or ask to talk privately. '+demoText('No one monitors this demo.'),groups:[
    group('',q('housing','Which describes your housing today?',['Stable housing','Worried about losing housing','No steady place to stay',priv,skip])),
    group('',q('safe','Do you feel safe in your neighborhood?',[...yes,unsure,priv,skip])),
    group('',q('smoke','Do you smoke tobacco?',['Currently','Previously','Never',priv,skip]),text('freq','How often?',{when:when('smoke','Currently')})),
    group('',q('alcohol','Do you currently drink alcohol?',[...yes,priv,skip])),
    group('',q('substance','Do you use recreational drugs or take medicines differently than prescribed?',[...yes,priv,skip]),q('details','What would you like to share about substance use?','area',{when:when('substance','Yes')})),
    group('',q('help','Would you like to talk privately about support?',[...yes,skip]))
  ]},
  {name:'Review',heading:'Review your answers',desc:'Use Edit to change an answer. '+demoText('Check each section before submitting the demo.'),groups:[]}
]
for(const [i,s] of sections.entries()){
  s.fields=s.groups.flatMap(g=>g.fields)
  for(const f of s.fields){f.section=i;if(i===6)f.optional=true}
}
const visible=(f,s)=>!f.when||f.when(s)
function loadSampleFiles(attachments){
  attachments.letter=[{name:'sample-referral.pdf',url:'sample-referral.pdf',pdf:true}]
}
function sampleData(){
  return {gender:skip,interpreter:'No',kind:'Mobile',remind:'Text',em:'Yes',ename:'Alex Sample',relation:'Sibling',ephone:'313-555-0155',second:'No',card:'No',extra:'No',pharm:directory[0].join(' · '),alcohol:'No',substance:skip,visit:'Hospital follow-up',reason:'I finished my antibiotics after leaving the hospital. I want to go over my follow-up lab results.',duration:'1–4 weeks ago',hospital:'Example Hospital, Dec 10, 2026',name:'Jordan Sample',dob:{year:'1954',month:'03',day:'14'},language:'English',contact:'Phone call',phone:'313-555-0143',pay:'Insured',plan:'Other',custom:'Demo Health',member:'TEST-234',...sampleHistory(),pcp:'Dr. Avery Example',ref:'Dr. Lee, Example Hospital',letter:'Yes',lab:'No',source:'Example Hospital',discharge:'Yes',dischargeLater:true,facility:'Example Hospital',housing:'Worried about losing housing',safe:priv,smoke:'Previously',help:'Yes'}
}
