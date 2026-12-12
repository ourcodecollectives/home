const uuid=value=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value||''));
export function validateConnection(config,origin){
 if(!config.enabled)throw Error('This form is not connected to Nexus yet.');
 if(!uuid(config.websiteId)||!config.turnstileSiteKey)throw Error('The inquiry form setup is incomplete. Please contact the team.');
 const allowed=new URL(config.websiteOrigin);if(allowed.protocol!=='https:'||allowed.origin!==origin)throw Error('This inquiry form is not enabled on this website.');
 const endpoint=new URL(config.endpoint);if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password||endpoint.search||endpoint.hash)throw Error('Invalid inquiry service configuration.');
 return endpoint.href+'?website_id='+encodeURIComponent(config.websiteId);
}
export function buildInquiry(values,config,{requestId,sourceUrl,token}){
 const fields=config.fields||{},get=name=>String(values[name]||'').trim();
 const name=(fields.name||[]).map(get).filter(Boolean).join(' '),email=get(fields.email),company=fields.company?get(fields.company):'';
 const message=(fields.message||[]).map(({name,label})=>get(name)?label+': '+get(name):'').filter(Boolean).join('\n\n');
 if(name.length<2||name.length>120)throw Error('Please enter a name between 2 and 120 characters.');
 if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Please enter a valid email address.');
 if(company.length>150||message.length>4000)throw Error('Please shorten your organization name or project details.');
 if(!values[fields.consent])throw Error('Please confirm that we may contact you about this inquiry.');
 if(!uuid(requestId)||!token)throw Error('Please complete the verification before sending.');
 const source=new URL(sourceUrl);source.search='';source.hash='';
 return {request_id:requestId,contact_name:name,email,company,message,consent:true,source_url:source.href,turnstile_token:token};
}
export async function sendInquiry(endpoint,payload,{fetcher=fetch}={}){
 const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000)});
 let result;try{result=await response.json()}catch{throw Error('Your inquiry was not confirmed. Please try later or contact the team.');}
 if(!response.ok||result.ok!==true)throw Error(result.error||'Your inquiry was not confirmed. Please try later or contact the team.');
 return true;
}
