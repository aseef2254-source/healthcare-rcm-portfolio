const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.remove('no-js');

const menu = $('.menu-toggle');
const nav = $('#main-nav');
function closeMenu(returnFocus = false) {
  const wasOpen = menu?.getAttribute('aria-expanded') === 'true';
  menu?.setAttribute('aria-expanded', 'false');
  nav?.classList.remove('open');
  if (returnFocus && wasOpen) menu.focus();
}
menu?.addEventListener('click', () => {
  if (!nav) return;
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
});
if (nav) $$('a', nav).forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true); });
document.addEventListener('click', event => {
  if (nav && menu && !nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
});
matchMedia('(min-width:701px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
if ($('#year')) $('#year').textContent = new Date().getFullYear();

// Native scrolling remains in control. There is no homepage film player or renderer.
const portrait = $('#portrait-stage');
const pointerDepth = matchMedia('(min-width:901px) and (hover:hover) and (pointer:fine)');
let portraitVisible = false;
let portraitTop = 0;
let portraitHeight = 1;
let tiltX = 0;
let tiltY = 0;
let scrollQueued = false;
function measurePortrait() {
  if (!portrait) return;
  // Offset geometry avoids feeding the visual transform back into its own progress.
  portraitTop = 0;
  let element = portrait;
  while (element) { portraitTop += element.offsetTop; element = element.offsetParent; }
  portraitHeight = Math.max(1, portrait.offsetHeight);
}
function resetPortrait() {
  tiltX = 0;
  tiltY = 0;
  if (!portrait) return;
  portrait.style.setProperty('--portrait-y', '0px');
  portrait.style.setProperty('--portrait-scale', '1');
  portrait.style.setProperty('--portrait-rotate-x', '0deg');
  portrait.style.setProperty('--portrait-rotate-y', '0deg');
}
function updateProgress() {
  scrollQueued = false;
  const documentRange = document.documentElement.scrollHeight - innerHeight;
  const ratio = documentRange > 0 ? Math.min(1, Math.max(0, scrollY / documentRange)) : 0;
  const progress = $('.reading-progress i');
  if (progress) progress.style.transform = `scaleX(${ratio})`;
  if (!portrait || !portraitVisible || document.hidden) return;
  if (reduced.matches) { resetPortrait(); return; }
  const start = Math.max(0, portraitTop - innerHeight * .5);
  const depth = Math.min(1, Math.max(0, (scrollY - start) / (portraitHeight + innerHeight * .3)));
  const desktop = pointerDepth.matches;
  portrait.style.setProperty('--portrait-y', `${(-depth * (desktop ? 36 : 16)).toFixed(2)}px`);
  portrait.style.setProperty('--portrait-scale', (1 - depth * (desktop ? .035 : .015)).toFixed(4));
  portrait.style.setProperty('--portrait-rotate-x', `${desktop ? tiltX.toFixed(2) : 0}deg`);
  portrait.style.setProperty('--portrait-rotate-y', `${desktop ? tiltY.toFixed(2) : 0}deg`);
}
function scheduleProgress() {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateProgress); }
}
addEventListener('scroll', scheduleProgress, { passive: true });
addEventListener('resize', () => { measurePortrait(); scheduleProgress(); }, { passive: true });
if (portrait) {
  measurePortrait();
  resetPortrait();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      portraitVisible = entries[0].isIntersecting;
      if (!portraitVisible) { tiltX = 0; tiltY = 0; }
      else scheduleProgress();
    }, { threshold: 0 });
    observer.observe(portrait);
  } else portraitVisible = true;
  portrait.addEventListener('pointermove', event => {
    if (reduced.matches || !pointerDepth.matches || !portraitVisible || document.hidden) return;
    const rect = portrait.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    tiltX = -y * 2.5;
    tiltY = x * 3.5;
    scheduleProgress();
  }, { passive: true });
  portrait.addEventListener('pointerleave', () => { tiltX = 0; tiltY = 0; scheduleProgress(); });
  pointerDepth.addEventListener('change', () => { tiltX = 0; tiltY = 0; scheduleProgress(); });
  reduced.addEventListener('change', () => { resetPortrait(); scheduleProgress(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { tiltX = 0; tiltY = 0; }
    else { measurePortrait(); scheduleProgress(); }
  });
}
scheduleProgress();

// Professional copy remains visible without observation or JavaScript.
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }
  }, { threshold: .1 });
  $$('.reveal').forEach(element => observer.observe(element));
}

const platforms = $$('#tech-grid [data-category]');
const filters = $$('[data-tech]');
platforms.forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    platforms.forEach(platform => {
      platform.classList.toggle('selected', platform === button);
      platform.setAttribute('aria-pressed', String(platform === button));
    });
    if ($('#tech-name')) $('#tech-name').textContent = $('strong', button)?.textContent || 'Platform workflow';
    if ($('#tech-description')) $('#tech-description').textContent = button.dataset.description || '';
  });
});
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => {
    filter.classList.toggle('active', filter === button);
    filter.setAttribute('aria-pressed', String(filter === button));
  });
  platforms.forEach(platform => {
    platform.hidden = button.dataset.tech !== 'all' && platform.dataset.category !== button.dataset.tech;
    if (platform.hidden) { platform.classList.remove('selected'); platform.setAttribute('aria-pressed', 'false'); }
  });
  if ($('#tech-name')) $('#tech-name').textContent = 'Technology-independent expertise.';
  if ($('#tech-description')) $('#tech-description').textContent = 'Select a platform to explore its role in the workflow.';
}));

// Prepare a reviewable message locally. The visitor chooses when to open their mail app.
const inquiryForm = $('#inquiry-form');
if (inquiryForm) {
  const recipient = 'saiyad.aseef@gmail.com';
  const nameField = $('#name', inquiryForm);
  const emailField = $('#email', inquiryForm);
  const phoneField = $('#phone', inquiryForm);
  const phoneWrapper = $('[data-phone-field]', inquiryForm);
  const methodField = $('#contact-method', inquiryForm);
  const organizationField = $('#organization', inquiryForm);
  const serviceField = $('#service-type', inquiryForm);
  const challengeField = $('#challenge', inquiryForm);
  const status = $('#inquiry-status', inquiryForm);
  const preview = document.createElement('section');
  preview.id = 'inquiry-preview';
  preview.className = 'inquiry-preview';
  preview.hidden = true;
  preview.setAttribute('aria-labelledby', 'inquiry-preview-title');
  if (status) status.insertAdjacentElement('afterend', preview);
  else inquiryForm.append(preview);
  const say = message => { if (status) status.textContent = message; };
  const prefersPhone = () => /^phone$/i.test(methodField?.value.trim() || '');
  const setPhoneState = () => {
    const needed = prefersPhone();
    if (phoneWrapper) phoneWrapper.hidden = !needed;
    if (phoneField) {
      phoneField.required = needed;
      phoneField.disabled = !needed;
      phoneField.setCustomValidity('');
    }
  };
  const clearDraft = () => {
    if (!preview.hidden) {
      preview.hidden = true;
      say('Your details changed. Prepare the email again to update the draft.');
    }
  };
  for (const field of [nameField, emailField, serviceField, challengeField]) if (field) field.required = true;
  if (organizationField) organizationField.required = false;
  if (emailField) emailField.type = 'email';
  if (phoneField) phoneField.type = 'tel';
  methodField?.addEventListener('change', setPhoneState);
  phoneField?.addEventListener('input', () => phoneField.setCustomValidity(''));
  inquiryForm.addEventListener('input', clearDraft);
  inquiryForm.addEventListener('change', clearDraft);
  inquiryForm.addEventListener('reset', () => {
    preview.hidden = true;
    say('');
    requestAnimationFrame(setPhoneState);
  });
  setPhoneState();

  inquiryForm.addEventListener('submit', event => {
    event.preventDefault();
    for (const field of [nameField, emailField, phoneField, organizationField, challengeField]) {
      if (field) field.value = field.value.trim();
    }
    setPhoneState();
    if (prefersPhone() && phoneField) {
      const digits = phoneField.value.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 20) phoneField.setCustomValidity('Enter a phone number, including the country code.');
    }
    if (!inquiryForm.reportValidity()) return;
    const organization = organizationField?.value || '';
    const subject = 'Revenue cycle consulting inquiry';
    const lines = [
      'Hello Aseef,', '',
      'I would like to discuss revenue cycle support.', '',
      `Name: ${nameField?.value || ''}`,
      `Email: ${emailField?.value || ''}`,
      ...(prefersPhone() ? [`Phone: ${phoneField?.value || ''}`] : []),
      ...(organization ? [`Organization: ${organization}`] : []),
      `Healthcare services: ${serviceField?.value || ''}`,
      `Preferred contact method: ${methodField?.value || 'Email'}`, '',
      'Current challenge and desired support:',
      challengeField?.value || '', ''
    ];
    const body = lines.join('\n');
    const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const title = document.createElement('h4');
    title.id = 'inquiry-preview-title';
    title.textContent = 'Review your email draft';
    const recipientLine = document.createElement('p');
    recipientLine.textContent = `To: ${recipient}`;
    const subjectLine = document.createElement('p');
    subjectLine.textContent = `Subject: ${subject}`;
    const draft = document.createElement('textarea');
    draft.id = 'inquiry-draft';
    draft.readOnly = true;
    draft.rows = 12;
    draft.value = body;
    draft.setAttribute('aria-label', 'Email draft to review and copy');
    const actions = document.createElement('div');
    actions.className = 'inquiry-preview-actions';
    const open = document.createElement('a');
    open.className = 'button button-mint';
    open.href = mailto;
    open.textContent = 'Open my email app';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'text-link';
    copy.textContent = 'Copy email draft';
    copy.addEventListener('click', async () => {
      const completeDraft = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(completeDraft);
        say(`Draft copied. Paste it into an email to ${recipient}, review it and send when ready.`);
      } catch {
        draft.focus();
        draft.select();
        say(`The draft is selected for copying. Paste it into an email to ${recipient}.`);
      }
    });
    actions.append(open, copy);
    const note = document.createElement('p');
    note.className = 'fine-print';
    note.textContent = 'This website has not sent your message. You review and send it from your email app.';
    preview.replaceChildren(title, recipientLine, subjectLine, draft, actions, note);
    preview.hidden = false;
    say('Your draft is ready to review below. It has not been sent.');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  });
}
