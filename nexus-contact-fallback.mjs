/* Local-only contact fallback; opens an email draft, never sends by itself. */
const centralEmail='justineluisinacay@gmail.com'; // Existing public contact on the parent site.
export function readEstimate(config){
 if(!config.dynamicForm)return '';
 try{
  // The parent guided estimator stores only service selections and preliminary prices.
  const details=sessionStorage.getItem('tc_inquiry_details');
  if(details)return details;
  const estimate=JSON.parse(sessionStorage.getItem('tc_inquiry_draft')||'null');
  if(estimate&&typeof estimate==='object')return (window.tcDescribeQuote?.(estimate)||[]).map(({division,name})=>division+': '+name).join(' · ');
 }catch{}
 return '';
}
export function inquiryDraft(values,config){
 const f=config.fields||{},get=k=>String(values[k]||'').trim();
 const lines=[`Website: ${new URL(config.websiteOrigin).hostname}`,`Name: ${(f.name||[]).map(get).filter(Boolean).join(' ')}`,`Email: ${get(f.email)}`];
 if(f.company&&get(f.company))lines.push('Organization: '+get(f.company));
 for(const {name,label} of f.message||[])if(get(name))lines.push(label+': '+get(name));
 return lines.join('\n\n');
}
export async function checkIntake(endpoint,{fetcher=fetch}={}){
 try{
  const response=await fetcher(endpoint,{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(6000)});
  const body=await response.json();
  // An enabled origin gets the exact 405 from the service's safe GET route.
  // A 403, CORS rejection, unavailable service or unexpected response is not a confirmed live route.
  return response.status===405 && body?.ok===false && body.error==='Use the website inquiry form.';
 }catch{return false;}
}
export function mountFallback(form,config,status,feedback){
 const host=document.createElement('div');host.className='nexus-contact-fallback';host.style.cssText='display:grid;gap:.5rem;margin:1rem 0;padding:1rem;border:1px solid currentColor;border-radius:.75rem';
 const name=document.createElement('strong');name.textContent='Email inquiry backup';
 const note=document.createElement('p');note.textContent='Prepare a draft in your email app, or copy your inquiry and send it to the central Collectives contact. Nothing is sent until you send the email yourself.';
 const contact=document.createElement('a');contact.href='mailto:'+centralEmail;contact.textContent=centralEmail;contact.style.cssText='text-decoration:underline;overflow-wrap:anywhere;color:inherit';
 const open=document.createElement('a');open.href='mailto:'+centralEmail+'?subject=Collectives%20website%20inquiry';open.textContent='Open email draft';open.style.cssText='color:inherit;text-decoration:underline;font-weight:750;display:inline-block';
 const copy=document.createElement('button');copy.type='button';copy.textContent='Copy inquiry text';copy.style.cssText='background:transparent;color:inherit;border:1px solid currentColor;border-radius:9px;padding:.7rem;font:inherit;font-weight:700;cursor:pointer';
 const result=document.createElement('textarea');result.readOnly=true;result.hidden=true;result.setAttribute('aria-label','Prepared inquiry text');result.rows=8;result.style.cssText='width:100%;max-width:100%;';
 const message=document.createElement('p');message.setAttribute('role','status');
 const draft=()=>{
  const values=Object.fromEntries(new FormData(form));
  if(config.dynamicForm)values.nexus_estimate=readEstimate(config);
  return inquiryDraft(values,config);
 };
 open.addEventListener('click',event=>{
  if(!form.reportValidity()){event.preventDefault();return;}
  const content=draft();result.value=content;
  const href='mailto:'+centralEmail+'?subject='+encodeURIComponent('Collectives website inquiry: '+new URL(config.websiteOrigin).hostname)+'&body='+encodeURIComponent(content);
  // Long drafts can exceed system email URL limits, so offer the exact text for copy.
  if(href.length>1800){event.preventDefault();result.hidden=false;result.focus();result.select();message.textContent='This inquiry is too long for a reliable email link. Copy the prepared text below and email the address above. Nothing has been sent.';return;}
  open.href=href;message.textContent='Email draft prepared. Review the draft and press Send in your email app; the website has not sent it.';
 });
 copy.addEventListener('click',async()=>{
  if(!form.reportValidity())return;
  const content=draft();result.value=content;
  try{await navigator.clipboard.writeText(content);message.textContent='Inquiry copied. Paste it into an email to '+centralEmail+' and send it yourself.';}
  catch{result.hidden=false;result.focus();result.select();message.textContent='Select and copy this inquiry, then email it to '+centralEmail+'. Nothing has been sent.';}
 });
 host.append(name,note,contact,open,copy,result,message);
 status.insertAdjacentElement('afterend',host);
 return {host,open,copy};
}
