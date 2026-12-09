/* Code Collectives: preserve the website's dark initial appearance on first visit.
   Atmosphere's official bootstrap remains unmodified and owns saved preferences. */
(function(){'use strict';var r=document.documentElement;try{var s=localStorage.getItem('collectives.atmosphere.v1:code-collectives')||localStorage.getItem('collectives.atmosphere.appearance.v1');if(!s||!['dark','light','system'].includes(JSON.parse(s).appearance)){r.dataset.theme='dark';r.style.colorScheme='dark';}}catch(e){r.dataset.theme='dark';r.style.colorScheme='dark';}})();
