import {validateConnection,buildInquiry,sendInquiry} from './nexus-lead-core.mjs';
import config from './nexus-lead-config.mjs';
function bindInquiry(form){
 const status=form.querySelector(config.statusSelector)||Object.assign(document.createElement('p'),{className:'nexus-inquiry-status'});
 if(!status.parentNode)form.append(status);status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.tabIndex=-1;
 let endpoint='',token='',widget=null,busy=false,requestId=crypto.randomUUID();
 const buttons=[...form.querySelectorAll(config.submitSelector||'[type="submit"]')];const originalLabels=buttons.map(b=>b.innerHTML);
 const feedback=message=>{status.textContent=message;status.focus({preventScroll:true})};
 // Capture before legacy mailto/FormSubmit handlers: live Nexus mode has one destination.
 window.addEventListener('submit',async event=>{
  if(event.target!==form)return;event.preventDefault();event.stopImmediatePropagation();if(busy)return;
  if(!form.reportValidity())return;
  try{
   if(!endpoint)throw Error('The inquiry form is not available yet. Please contact the team.');
   const fields=Object.fromEntries(new FormData(form));
   if(config.honeypot&&String(fields[config.honeypot]||'').trim())throw Error('Please review your form before sending.');
   if(config.dynamicForm){
    try{
     const estimate=JSON.parse(sessionStorage.getItem('tc_inquiry_draft')||'null');
     if(estimate&&typeof estimate==='object'){
      fields.nexus_estimate=['job','creative','care','media','project','brand']
       .filter(key=>typeof estimate[key]==='string'&&estimate[key]!=='none')
       .map(key=>key+': '+estimate[key].slice(0,120)).join(' · ');
     }
    }catch{}
   }
   const payload=buildInquiry(fields,config,{requestId,sourceUrl:location.href,token});
   busy=true;buttons.forEach(b=>{b.disabled=true;b.textContent='Sending…'});status.textContent='Sending your inquiry…';
   await sendInquiry(endpoint,payload);
   feedback('Your inquiry has been received. The team will follow up using the email you provided.');form.reset();if(config.dynamicForm)window.tcClearDraft?.();requestId=crypto.randomUUID();
  }catch(error){feedback(error.message)}finally{busy=false;token='';buttons.forEach((b,i)=>{b.disabled=false;b.innerHTML=originalLabels[i]});if(widget!==null&&window.turnstile)window.turnstile.reset(widget)}
 },true);
 try{
  endpoint=validateConnection(config,location.origin);
  buttons.forEach(b=>{b.hidden=false;b.type='submit'});
  if(config.dynamicForm)form.querySelector('#tc-turnstile')?.remove();
  const consent=form.elements.namedItem(config.fields.consent);
  if(!consent)throw Error('The inquiry consent control is missing. Please contact the team.');
  consent.required=true;
  const consentLabel=consent.labels?.[0];
  if(!consentLabel)throw Error('The inquiry consent label is missing. Please contact the team.');
  const notice=document.createElement('a');
  notice.href=config.privacyNoticeUrl;
  notice.target='_blank';
  notice.rel='noopener noreferrer';
  notice.textContent='Website Inquiry Privacy Notice';
  const consentText=document.createElement('span');
  consentText.append('I agree that Our Collectives may use my details to respond to this inquiry. Read the ',notice,'.');
  consentLabel.replaceChildren(consent,consentText);
  const guard=form.querySelector('[data-nexus-fields]');if(guard)guard.disabled=false;
  const setup=form.querySelector('.nexus-setup-status');if(setup)setup.remove();
  for(const selector of config.legacyNoticeSelectors||[]){const notice=form.querySelector(selector);if(notice)notice.textContent='Send your inquiry securely to the Collective team through Nexus.';}
  const help=form.querySelector('.form-note,.form-help');if(help)help.textContent='Your details are used to respond to this inquiry. We will confirm here when it has been received.';
  const host=document.createElement('div');host.className='nexus-verification';
  const submit=buttons[0];if(submit)submit.parentNode.insertBefore(host,submit);else form.append(host);
  const renderWidget=()=>{widget=window.turnstile.render(host,{sitekey:config.turnstileSiteKey,action:'nexus-lead',callback:value=>{token=value},'expired-callback':()=>{token='';status.textContent='Verification expired. Please verify again.'},'error-callback':()=>{token='';status.textContent='Verification is unavailable. Please try later.'}})};
  if(window.turnstile)renderWidget();else{
   const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;script.onload=renderWidget;script.onerror=()=>feedback('Verification could not load. Please try later.');document.head.append(script);
  }
 }catch(error){endpoint='';feedback(error.message)}
}

if(config.enabled){
 const bindReadyForm=()=>{
  const form=document.querySelector(config.formSelector);
  if(!form||config.dynamicForm&&form.dataset.tcCommercial!=='ready')return false;
  bindInquiry(form);
  return true;
 };
 if(!bindReadyForm()&&config.dynamicForm){
  const observer=new MutationObserver(()=>{if(bindReadyForm())observer.disconnect();});
  observer.observe(document.body,{childList:true,subtree:true});
 }
}
