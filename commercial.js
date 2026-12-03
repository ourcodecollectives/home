/* Code Collectives V15: inquiry handling for a static GitHub Pages site.
   Sending is deliberately disabled until verified business/policy details and
   a real Formspree endpoint are supplied in site-config.js. */
(() => {
  'use strict';
  const cfg = window.CODE_COLLECTIVES_CONFIG || {};
  const page = document.documentElement;
  const fields = new Set([
    'operatorName', 'businessEmail', 'privacyEmail', 'businessAddress',
    'publicDomain', 'inquiryProvider', 'inquiryRetention', 'lastPolicyReview'
  ]);
  const getConfig = key => typeof cfg[key] === 'string' ? cfg[key].trim() : '';
  document.querySelectorAll('[data-business-field]').forEach(el => {
    const key = el.getAttribute('data-business-field');
    if (!fields.has(key)) return;
    const value = getConfig(key);
    if (value) {
      el.textContent = value;  // Never interpolate untrusted business fields as HTML.
      el.classList.remove('pending-business-detail');
    }
  });

  const legalFields = [
    'operatorName', 'businessEmail', 'privacyEmail', 'businessAddress',
    'inquiryProvider', 'inquiryRetention', 'lastPolicyReview'
  ];
  const legalReady = cfg.policyApproved === true && legalFields.every(key => getConfig(key));
  if (legalReady) {
    page.classList.add('legal-reviewed');
    document.querySelectorAll('[data-draft-banner]').forEach(el => { el.hidden = true; });
  }

  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('contactStatus');
  const modeLabel = document.getElementById('deliveryMode');
  const finePrint = document.getElementById('contactFine');
  const send = document.getElementById('sendInquiry');
  const copy = document.getElementById('copyInquiry');
  const count = document.getElementById('messageCount');
  const message = document.getElementById('contactMessage');
  const email = document.getElementById('contactEmail');
  const originalLabel = send.querySelector('[data-send-label]');
  const endpoint = getConfig('inquiryEndpoint');
  const allowedEndpoint = cfg.inquiryMode === 'formspree' &&
    /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9_-]+$/.test(endpoint);
  const enabled = Boolean(legalReady && allowedEndpoint && getConfig('inquiryProvider').toLowerCase() === 'formspree');
  let submitting = false;

  if (enabled) {
    send.hidden = false;
    send.type = 'submit';
    copy.classList.add('copy-secondary');
    copy.classList.remove('primary');
    modeLabel.textContent = 'Secure inquiry form · Processed through Formspree.';
    finePrint.textContent = 'Only the information you submit will be sent to our inquiry processor. See our Privacy Notice for details.';
  } else {
    send.hidden = true;
    send.type = 'button';
    copy.hidden = false;
    modeLabel.textContent = 'Preview mode · Your inquiry is not sent.';
    finePrint.textContent = 'Copy your project brief to keep it locally. Online delivery requires an approved privacy notice and a verified form receiver.';
  }

  function setStatus(text, type = '') {
    status.textContent = text;
    status.className = `form-status${type ? ` ${type}` : ''}`;
  }
  function val(field) { return String(new FormData(form).get(field) || '').trim(); }
  function brief() {
    const list = [
      ['Name', 'name'], ['Email', 'email'], ['Organization', 'organization'],
      ['Project type', 'project-type'], ['Budget', 'budget'],
      ['Timeline', 'timeline'], ['Message', 'message']
    ];
    return 'CODE COLLECTIVES — PROJECT INQUIRY DRAFT\n\n' +
      list.map(([label, key]) => `${label}: ${val(key)}`).join('\n') +
      '\n\nLocal copy only. This draft has not been sent.';
  }
  function updateCount() {
    if (count) count.textContent = `${message.value.length} / ${message.maxLength} characters`;
  }
  message.addEventListener('input', updateCount);
  updateCount();
  form.querySelectorAll('input, textarea, select').forEach(input => {
    input.addEventListener('input', () => {
      if (!submitting && status.textContent) setStatus('');
    });
  });
  function validate() {
    if (!form.reportValidity()) {
      setStatus('Please check the required fields and privacy consent.', 'error');
      return false;
    }
    if (!val('name') || !val('email') || !val('project-type') || val('message').length < 20) {
      setStatus('Enter your name, a valid email, project type, and at least 20 characters about your idea.', 'error');
      return false;
    }
    return true;
  }
  function setBusy(busy) {
    submitting = busy;
    send.disabled = busy;
    send.toggleAttribute('aria-busy', busy);
    if (originalLabel) originalLabel.textContent = busy ? 'Sending inquiry…' : 'Send inquiry';
    if (busy) form.setAttribute('data-sending', '');
    else form.removeAttribute('data-sending');
  }
  const safeError = (response, data) => {
    if (response.status === 429) return 'Too many requests were received. Please wait a little and try again.';
    if (response.status >= 500) return 'The inquiry service is temporarily unavailable. Please try again later.';
    if (response.status === 422 || response.status === 400) {
      const message = Array.isArray(data?.errors) ? data.errors.map(e => e.message).filter(x => typeof x === 'string').slice(0, 2).join(' ') : '';
      return message || 'The receiving service rejected some details. Please review the form and try again.';
    }
    return 'We could not confirm receipt. Please retry, or copy your inquiry to keep a local draft.';
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!enabled) {
      setStatus('Delivery is not configured. No message was sent; please copy your draft.', 'error');
      return;
    }
    if (submitting || !validate()) return;
    if (val('_gotcha')) { // Formspree's standard spam honeypot; never send a bot payload.
      setStatus('This submission could not be processed. Please try again.', 'error');
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    setBusy(true);
    setStatus('Connecting to our inquiry service…');
    try {
      const payload = new FormData(form);
      payload.set('_subject', 'New Code Collectives project inquiry');
      payload.set('_replyto', email.value.trim());
      // A successful HTTP receipt is not proof of delivery to the business inbox.
      const response = await fetch(endpoint, {
        method: 'POST', headers: {Accept: 'application/json'},
        body: payload, signal: controller.signal, mode: 'cors'
      });
      let result = null;
      try { result = await response.json(); } catch { /* Provider returned an unexpected body. */ }
      if (!response.ok || result?.ok === false) {
        setStatus(safeError(response, result), 'error');
        return;
      }
      if (!result || result.ok !== true) {
        setStatus('The service returned an unexpected response. We cannot confirm receipt. Please keep your draft and try again.', 'error');
        return;
      }
      setStatus('Inquiry received by our form service. We’ll review it and reply by email. Thank you.', 'success');
      form.reset();
      updateCount();
    } catch (error) {
      setStatus(error?.name === 'AbortError'
        ? 'The connection timed out. Receipt is unconfirmed; please try again or copy your draft.'
        : 'Could not reach our inquiry service. No receipt was confirmed. Please try again or copy your draft.', 'error');
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  });

  copy.addEventListener('click', async () => {
    const data = brief();
    const old = form.querySelector('.brief-fallback');
    if (old) old.remove();
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(data);
      setStatus('Draft copied. No message was sent.', 'success');
    } catch {
      const area = document.createElement('textarea');
      area.className = 'brief-fallback';
      area.readOnly = true;
      area.value = data;
      area.setAttribute('aria-label', 'Select and copy your inquiry draft');
      form.append(area);
      area.focus(); area.select();
      setStatus('Select and copy the draft below. No message was sent.');
    }
  });
})();
