/* Progressive, dependency-free interactions for the portfolio. */
(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The navigation remains ordinary anchor navigation when JavaScript is absent.
  const menu = $('.menu-toggle');
  const navigation = $('#main-nav');
  if (menu && navigation) {
    const closeMenu = (returnFocus = false) => {
      const wasOpen = menu.getAttribute('aria-expanded') === 'true';
      menu.setAttribute('aria-expanded', 'false');
      navigation.classList.remove('open');
      if (returnFocus && wasOpen) menu.focus();
    };
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      navigation.classList.toggle('open', open);
    });
    $$('a', navigation).forEach(link => link.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu(true);
    });
    document.addEventListener('click', event => {
      if (!navigation.contains(event.target) && !menu.contains(event.target)) closeMenu();
    });
    window.matchMedia('(min-width: 701px)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }

  const cycleStages = [
    {
      name: 'Patient intake',
      description: 'Build a reliable account before the first claim begins.',
      risk: 'Incomplete demographics, inconsistent member details and missed secondary coverage create avoidable downstream rework.',
      control: 'Use a structured intake checklist, validate required fields and give unresolved exceptions a clear owner before billing.',
      deliverable: 'Account-readiness checklist & intake exception queue'
    },
    {
      name: 'Eligibility & benefits',
      description: 'Turn coverage information into a clear pre-service handoff.',
      risk: 'Inactive coverage, unclear network status, benefit limits and overlooked secondary plans can leave billing teams working with incomplete information.',
      control: 'Review plan and service-specific benefits, record the verification source and date, and route unresolved coverage or coordination-of-benefits questions for follow-up.',
      deliverable: 'VOB framework, verification log & coverage exception tracker'
    },
    {
      name: 'Authorization readiness',
      description: 'Keep the authorized service and the planned care in view.',
      risk: 'Missing authorization details, mismatched service dates or levels of care, and untracked units can create preventable billing exceptions.',
      control: 'Check the applicable payer requirements, document authorization scope and dates, and coordinate discrepancies with the responsible clinical or operations team.',
      deliverable: 'Authorization tracking log & escalation workflow'
    },
    {
      name: 'Documentation & coding',
      description: 'Make claim readiness a deliberate checkpoint.',
      risk: 'Incomplete service records or inconsistencies between diagnoses, codes, modifiers and supporting documentation can trigger rework or payer requests.',
      control: 'Review billing readiness against the client’s approved documentation process and current payer guidance; route clinical or coding questions to the appropriate qualified owner.',
      deliverable: 'Documentation-readiness checklist & coding exception handoff'
    },
    {
      name: 'Claims submission',
      description: 'Follow the claim beyond the send button.',
      risk: 'Unworked clearinghouse rejections, incorrect claim details and missing acceptance confirmation can delay a claim before adjudication even begins.',
      control: 'Review submission and acceptance responses, assign rejection corrections, retain submission evidence and track payer-specific filing deadlines.',
      deliverable: 'Submission control log, rejection queue & filing tracker'
    },
    {
      name: 'Payer adjudication',
      description: 'Translate payer responses into the right next action.',
      risk: 'Pending claims, unexplained adjustments and inconsistent payer decisions can sit unresolved when responses are not reviewed systematically.',
      control: 'Review claim status and remittance explanations, distinguish processing delays from decisions requiring action, and document the evidence needed for payer follow-up.',
      deliverable: 'Payer status review & adjudication exception log'
    },
    {
      name: 'AR & denial resolution',
      description: 'Resolve today’s accounts and identify tomorrow’s prevention opportunities.',
      risk: 'Aging accounts, repeated follow-ups without a decision path, and recurring denials can obscure the work that requires timely attention.',
      control: 'Prioritize accounts by age and issue, investigate root causes, select the appropriate appeal, correction or escalation route, and assign the next action and owner.',
      deliverable: 'AR work queue, appeal tracker & root-cause corrective action log'
    },
    {
      name: 'Payment posting',
      description: 'Keep account balances grounded in the remittance.',
      risk: 'Misapplied payments, overlooked adjustments and unclear patient responsibility can distort account balances and create unnecessary follow-up.',
      control: 'Review ERA/EOB detail, match posting to the relevant accounts, investigate adjustment discrepancies and keep unresolved posting exceptions visible.',
      deliverable: 'Payment posting review & ERA/EOB exception queue'
    },
    {
      name: 'Reconciliation',
      description: 'Connect remittances, posted payments and bank activity.',
      risk: 'Unmatched deposits, missing remittances, posting differences and unresolved underpayments can leave gaps in the financial picture.',
      control: 'Compare payment sources, separate confirmed matches from items needing investigation, and track exceptions through a documented resolution process.',
      deliverable: 'Insurance payment reconciliation & financial exception tracker'
    },
    {
      name: 'Revenue optimization',
      description: 'Use what the cycle teaches to strengthen the next one.',
      risk: 'Recurring problems remain recurring when reports do not lead to an assigned improvement, an updated process or shared team knowledge.',
      control: 'Review trends across the cycle, identify leakage patterns, agree corrective actions, update SOPs and training, and monitor the controls with the client’s reporting measures.',
      deliverable: 'Revenue integrity review, corrective-action plan & operating SOPs'
    }
  ];

  // A single panel per tab set avoids duplicating content in the reading order.
  function initializeTabs(buttons, panel, render, orientation = 'horizontal') {
    if (!buttons.length || !panel) return null;
    let selected = Math.max(0, buttons.findIndex(button => button.getAttribute('aria-selected') === 'true'));
    const activate = (index, moveFocus = false) => {
      selected = (index + buttons.length) % buttons.length;
      buttons.forEach((button, i) => {
        const active = i === selected;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', buttons[selected].id);
      render(selected);
      if (moveFocus) buttons[selected].focus({ preventScroll: true });
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(index));
      button.addEventListener('keydown', event => {
        const axis = typeof orientation === 'function' ? orientation() : orientation;
        const previous = axis === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
        const next = axis === 'vertical' ? 'ArrowDown' : 'ArrowRight';
        let target;
        if (event.key === previous) target = selected - 1;
        else if (event.key === next) target = selected + 1;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = buttons.length - 1;
        else return;
        event.preventDefault();
        activate(target, true);
      });
    });
    activate(selected);
    return { next: () => activate(selected + 1, true) };
  }

  const cycle = initializeTabs($$('[data-stage]'), $('#cycle-panel'), index => {
    const stage = cycleStages[index];
    setText('cycle-count', `${String(index + 1).padStart(2, '0')} / ${cycleStages.length}`);
    for (const key of ['name', 'description', 'risk', 'control', 'deliverable']) {
      setText(`cycle-${key}`, stage[key]);
    }
  });
  $('.next-stage')?.addEventListener('click', () => cycle?.next());

  const specialties = [
    {
      kicker: 'CONSISTENCY ACROSS THE CARE JOURNEY',
      name: 'Mental health & psychotherapy',
      description: 'Bring consistency to benefits verification, session billing, payer follow-up and patient responsibility in group and individual practice workflows.',
      points: [
        'Review service-specific benefits, network participation and visit limitations.',
        'Align billed services, modifiers and supporting documentation with the applicable payer requirements.',
        'Track recurring denials and communicate corrections back to the front end.'
      ]
    },
    {
      kicker: 'COORDINATED OUTPATIENT OPERATIONS',
      name: 'Psychiatry & outpatient',
      description: 'Connect visit documentation, service billing and payer follow-up so outpatient accounts move through a consistent process.',
      points: [
        'Review coverage, provider participation and the service details needed for billing.',
        'Escalate diagnosis, coding, modifier or documentation discrepancies to the appropriate qualified owner.',
        'Separate claim rejections, payer denials and patient-responsibility questions into clear work queues.'
      ]
    },
    {
      kicker: 'VISIBILITY THROUGH CHANGES IN CARE',
      name: 'Substance use disorder',
      description: 'Support revenue-cycle coordination across treatment settings, with attention to authorization scope and documentation handoffs.',
      points: [
        'Confirm the benefit and authorization information relevant to the planned service setting.',
        'Track service dates and level-of-care changes with the responsible operations and clinical teams.',
        'Keep payer requests and unresolved billing exceptions assigned and visible.'
      ]
    },
    {
      kicker: 'AUTHORIZATION MEETS SERVICE DELIVERY',
      name: 'Intensive outpatient programs',
      description: 'Bring structure to the handoffs between IOP scheduling, attendance documentation, authorized services and claims.',
      points: [
        'Review payer-specific benefit, authorization and billing requirements for the program.',
        'Compare documented services and dates with the applicable authorization scope.',
        'Investigate recurring unit, service or documentation discrepancies before they become routine rework.'
      ]
    },
    {
      kicker: 'A CLEARER PROGRAM BILLING WORKFLOW',
      name: 'Partial hospitalization programs',
      description: 'Keep PHP billing operations connected to program documentation, coverage and payer review requirements.',
      points: [
        'Track authorization details and any changes affecting the service period.',
        'Coordinate complete billing documentation and route medical-record requests to the appropriate team.',
        'Follow payer decisions through correction, reconsideration or appeal when supported by the account facts.'
      ]
    },
    {
      kicker: 'ATTENTION TO THE FULL SERVICE PERIOD',
      name: 'Residential & detoxification',
      description: 'Support consistent account review across admission, service dates, level-of-care transitions and discharge-related billing handoffs.',
      points: [
        'Keep coverage and authorization information connected to the billed service period.',
        'Review billing exceptions involving service setting, diagnoses, modifiers or documentation against the applicable payer guidance.',
        'Coordinate payer follow-up and unresolved accounts with clear ownership across teams.'
      ]
    },
    {
      kicker: 'WORKFLOW EXPOSURE · SCOPE AGREED UPFRONT',
      name: 'ABA billing workflow exposure',
      description: 'My ABA experience is workflow exposure. Any support is scoped to that experience and the client’s established specialist guidance.',
      points: [
        'Organize authorization and service-detail tracking within the client’s approved workflow.',
        'Support claim-status follow-up, rejection review and exception documentation within the agreed scope.',
        'Escalate specialist coding, clinical documentation and payer-interpretation questions to the responsible expert.'
      ]
    }
  ];
  const specialtyMedia = window.matchMedia('(max-width: 700px)');
  const specialtyAxis = () => specialtyMedia.matches ? 'horizontal' : 'vertical';
  const syncSpecialtyAxis = () => $('.specialty-tabs')?.setAttribute('aria-orientation', specialtyAxis());
  syncSpecialtyAxis();
  specialtyMedia.addEventListener('change', syncSpecialtyAxis);
  initializeTabs($$('[data-specialty]'), $('#specialty-panel'), index => {
    const specialty = specialties[index];
    for (const key of ['kicker', 'name', 'description']) setText(`specialty-${key}`, specialty[key]);
    const list = $('#specialty-points');
    if (list) list.replaceChildren(...specialty.points.map(point => {
      const item = document.createElement('li');
      item.textContent = point;
      return item;
    }));
  }, specialtyAxis);

  const platformButtons = $$('#tech-grid [data-category]');
  const filterButtons = $$('[data-tech]');
  const defaultTechName = $('#tech-name')?.textContent || '';
  const defaultTechDescription = $('#tech-description')?.textContent || '';
  platformButtons.forEach(button => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      platformButtons.forEach(platform => {
        const selected = platform === button;
        platform.classList.toggle('selected', selected);
        platform.setAttribute('aria-pressed', String(selected));
      });
      setText('tech-name', $('strong', button)?.textContent || 'Platform workflow');
      setText('tech-description', button.dataset.description || '');
    });
  });
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const category = button.dataset.tech;
    filterButtons.forEach(filter => {
      const selected = filter === button;
      filter.classList.toggle('active', selected);
      filter.setAttribute('aria-pressed', String(selected));
    });
    platformButtons.forEach(platform => {
      platform.hidden = category !== 'all' && platform.dataset.category !== category;
      if (platform.hidden && platform.getAttribute('aria-pressed') === 'true') {
        platform.setAttribute('aria-pressed', 'false');
        platform.classList.remove('selected');
        setText('tech-name', defaultTechName);
        setText('tech-description', defaultTechDescription);
      }
    });
  }));

  setText('year', new Date().getFullYear());

  // Only off-screen content is enhanced. Content stays readable if observation fails.
  let revealObserver;
  const showAll = () => {
    document.documentElement.classList.remove('js-reveal');
    $$('.reveal').forEach(element => element.classList.add('is-visible'));
    revealObserver?.disconnect();
  };
  const observeReveals = scope => {
    const elements = $$('.reveal', scope);
    if (!revealObserver) {
      elements.forEach(element => element.classList.add('is-visible'));
      return;
    }
    elements.forEach(element => {
      const bounds = element.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom >= 0) element.classList.add('is-visible');
      else revealObserver.observe(element);
    });
  };
  try {
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.06, rootMargin: '0px 0px 30px 0px' });
      observeReveals(document);
      document.documentElement.classList.add('js-reveal');
      document.addEventListener('focusin', event => {
        const element = event.target.closest('.reveal');
        if (element) {
          element.classList.add('is-visible');
          revealObserver.unobserve(element);
        }
      });
    } else showAll();
    reduceMotion.addEventListener('change', event => {
      if (event.matches) showAll();
    });
  } catch {
    showAll();
  }

  // GitHub-editable article index. Static markup is the offline/no-JS fallback.
  async function loadInsights() {
    const grid = $('.insights-grid');
    if (!grid || !/^https?:$/.test(window.location.protocol)) return;
    try {
      const response = await fetch(new URL('content/insights.json', document.baseURI));
      if (!response.ok) return;
      const articles = await response.json();
      if (!Array.isArray(articles)) return;
      const published = articles.filter(article => {
        if (article.status !== 'published' || typeof article.title !== 'string' || typeof article.summary !== 'string') return false;
        try { return new URL(article.url).protocol === 'https:' && /^\d{4}-\d{2}-\d{2}$/.test(article.date); }
        catch { return false; }
      }).sort((a, b) => b.date.localeCompare(a.date));
      if (!published.length) {
        $('#insights').hidden = true;
        return;
      }
      const cards = published.map((article, index) => {
        const card = document.createElement('a');
        card.className = 'insight-card reveal';
        card.href = article.url;
        const art = document.createElement('div');
        art.className = `insight-art ${index % 2 ? 'art-flow' : 'art-denials'}`;
        art.setAttribute('aria-hidden', 'true');
        if (index % 2) {
          for (let i = 0; i < 5; i += 1) art.append(document.createElement('i'));
        } else {
          for (let i = 0; i < 3; i += 1) art.append(document.createElement('span'));
          art.append(document.createElement('i'));
        }
        const metadata = document.createElement('p');
        metadata.className = 'micro-label';
        const date = new Date(`${article.date}T12:00:00Z`);
        metadata.textContent = `${article.category || 'Professional perspective'} · ${new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(date)}`;
        const title = document.createElement('h3');
        title.textContent = article.title;
        const summary = document.createElement('p');
        summary.textContent = article.summary;
        const label = document.createElement('span');
        label.className = 'text-link';
        label.textContent = `Read on ${article.source || 'the original source'}`;
        card.append(art, metadata, title, summary, label);
        return card;
      });
      grid.replaceChildren(...cards);
      observeReveals(grid);
    } catch {
      // Keep the authored article links when the optional JSON cannot be loaded.
    }
  }
  loadInsights();
})();
