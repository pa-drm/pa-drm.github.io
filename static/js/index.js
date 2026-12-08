document.addEventListener('DOMContentLoaded', () => {
  const rangeSupportPromise = detectRangeSupport();

  initScrollToTop();
  initVideoTheater(rangeSupportPromise);
  initPresentationVideo(rangeSupportPromise);
  initBenchmarkTabs();
  initCompareSlider();
  initLightbox();
  initBibtexCopy();
});

/* --------------------------------------------------------------------------
 * 0. HTTP Range Detection & In-Memory Blob Fallback for Seekable Playback
 * -------------------------------------------------------------------------- */
const videoBlobCache = new Map();
const videoBlobInflight = new Map();

async function detectRangeSupport() {
  if (window.location.protocol === 'file:') {
    return true;
  }
  try {
    const resp = await fetch('static/videos/real_zebra_pp.mp4', {
      method: 'HEAD',
      cache: 'no-store',
    });
    const acceptRanges = (resp.headers.get('accept-ranges') || '').toLowerCase();
    return acceptRanges === 'bytes';
  } catch (_err) {
    return false;
  }
}

async function getSeekableVideoUrl(url, supportsRange) {
  if (supportsRange) {
    return url;
  }
  if (videoBlobCache.has(url)) {
    return videoBlobCache.get(url);
  }
  if (videoBlobInflight.has(url)) {
    return videoBlobInflight.get(url);
  }

  const pending = (async () => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return url;
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      videoBlobCache.set(url, blobUrl);
      return blobUrl;
    } catch (_err) {
      return url;
    } finally {
      videoBlobInflight.delete(url);
    }
  })();

  videoBlobInflight.set(url, pending);
  return pending;
}

/* --------------------------------------------------------------------------
 * 1. Scroll-to-Top Button
 * -------------------------------------------------------------------------- */
function initScrollToTop() {
  const scrollBtn = document.getElementById('scroll-to-top');
  if (!scrollBtn) return;

  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    scrollBtn.classList.toggle('is-visible', scrollTop > 420);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* --------------------------------------------------------------------------
 * 2. Synchronized Dual-Domain Experiment Demonstrations Theater (Plyr)
 * -------------------------------------------------------------------------- */
function initVideoTheater(rangeSupportPromise) {
  const theaterEl = document.querySelector('.video-theater');
  const domainButtons = document.querySelectorAll('[data-theater-domain]');
  const taskTabsWrap = document.getElementById('theater-task-tabs');
  const promptEl = document.getElementById('theater-prompt');
  const statusEl = document.getElementById('theater-status');
  const btnRestart = document.getElementById('theater-restart');

  const slots = {
    eh: {
      video: document.getElementById('video-slot-eh'),
      badge: document.getElementById('badge-slot-eh'),
      note: document.getElementById('note-slot-eh'),
      plyr: null,
    },
    fi: {
      video: document.getElementById('video-slot-fi'),
      badge: document.getElementById('badge-slot-fi'),
      note: document.getElementById('note-slot-fi'),
      plyr: null,
    },
    pp: {
      video: document.getElementById('video-slot-pp'),
      badge: document.getElementById('badge-slot-pp'),
      note: document.getElementById('note-slot-pp'),
      plyr: null,
    },
  };

  if (!theaterEl || !slots.eh.video || !slots.fi.video || !slots.pp.video) return;

  if (typeof Plyr !== 'undefined') {
    ['eh', 'fi', 'pp'].forEach((m) => {
      slots[m].plyr = new Plyr(slots[m].video, {
        controls: ['play', 'progress', 'current-time', 'mute', 'fullscreen'],
        muted: true,
        loop: { active: true },
        clickToPlay: true,
      });
    });
  }

  const domains = {
    real: {
      defaultTask: 'zebra',
      tasks: [
        { key: 'zebra', label: 'Zebra' },
        { key: 'bottle', label: 'Bottle' },
        { key: 'cow', label: 'Cow' },
      ],
      items: {
        zebra: {
          prompt: 'Physical Franka Panda · "Place the zebra on the second shelf" (1080p HD)',
          stats: 'Real-World Zebra (5 trials/method) — EH: 0/5 · FI: 2/5 · PA-DRM (PP): 4/5',
          videos: {
            eh: 'static/videos/real_zebra_eh.mp4',
            fi: 'static/videos/real_zebra_fi.mp4',
            pp: 'static/videos/real_zebra_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/real_zebra_eh.jpg',
            fi: 'static/images/posters/real_zebra_fi.jpg',
            pp: 'static/images/posters/real_zebra_pp.jpg',
          },
          badges: {
            eh: { text: '0/5 · Collision', cls: 'is-baseline' },
            fi: { text: '2/5 · Collision', cls: 'is-baseline' },
            pp: { text: '4/5 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand ignores the grasped zebra and drives it directly into the shelf frame.',
            fi: 'Fixed isotropic inflation either collides on tight approach or drops the zebra before seating.',
            pp: 'PA-DRM validates the arm-payload proxy online and places the zebra cleanly on shelf two.',
          },
        },
        bottle: {
          prompt: 'Physical Franka Panda · "Place the bottle on the second shelf" (1080p HD)',
          stats: 'Real-World Bottle (5 trials/method) — EH: 1/5 · FI: 1/5 · PA-DRM (PP): 5/5',
          videos: {
            eh: 'static/videos/real_bottle_eh.mp4',
            fi: 'static/videos/real_bottle_fi.mp4',
            pp: 'static/videos/real_bottle_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/real_bottle_eh.jpg',
            fi: 'static/images/posters/real_bottle_fi.jpg',
            pp: 'static/images/posters/real_bottle_pp.jpg',
          },
          badges: {
            eh: { text: '1/5 · Collision', cls: 'is-baseline' },
            fi: { text: '1/5 · Collision', cls: 'is-baseline' },
            pp: { text: '5/5 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand contacts the shelf edge with the carried bottle (4/5 failures).',
            fi: 'Fixed Inflation takes overly conservative detours (8.482 s mean traj.) and still hits 4/5 failures.',
            pp: 'PA-DRM achieves 5/5 (100%) blind-audited bottle placements on the physical Franka arm.',
          },
        },
        cow: {
          prompt: 'Physical Franka Panda · "Set the cow down on the second shelf" (1080p HD)',
          stats: 'Real-World Cow (5 trials/method) — EH: 0/5 · FI: 3/5 · PA-DRM (PP): 4/5',
          videos: {
            eh: 'static/videos/real_cow_eh.mp4',
            fi: 'static/videos/real_cow_fi.mp4',
            pp: 'static/videos/real_cow_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/real_cow_eh.jpg',
            fi: 'static/images/posters/real_cow_fi.jpg',
            pp: 'static/images/posters/real_cow_pp.jpg',
          },
          badges: {
            eh: { text: '0/5 · Collision', cls: 'is-baseline' },
            fi: { text: '3/5 · Contact', cls: 'is-baseline' },
            pp: { text: '4/5 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand collides with the shelf barrier in 5/5 physical cow placement attempts.',
            fi: 'Fixed Inflation mis-sizes the cow geometry, causing contact and toppling on placement.',
            pp: 'PA-DRM places the cow upright on the second shelf with collision-free clearance.',
          },
        },
      },
    },
    sim: {
      defaultTask: 'zebra',
      tasks: [
        { key: 'zebra', label: 'Zebra' },
        { key: 'cow', label: 'Cow' },
        { key: 'cat', label: 'Cat' },
        { key: 'knife', label: 'Knife' },
      ],
      items: {
        zebra: {
          prompt: 'MuJoCo Simulation · "Place the zebra on the second shelf" (Cluttered shelf)',
          stats: 'Batch outcomes — EH: 0/20 · FI: 3/20 · PA-DRM (PP): 16/20',
          videos: {
            eh: 'static/videos/sim_zebra_eh.mp4',
            fi: 'static/videos/sim_zebra_fi.mp4',
            pp: 'static/videos/sim_zebra_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/sim_zebra_eh.jpg',
            fi: 'static/images/posters/sim_zebra_fi.jpg',
            pp: 'static/images/posters/sim_zebra_pp.jpg',
          },
          badges: {
            eh: { text: '0/20 · Collision', cls: 'is-baseline' },
            fi: { text: '3/20 · Collision', cls: 'is-baseline' },
            pp: { text: '16/20 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand ignores the grasped zebra, colliding with the shelf edge and dropping it onto the table.',
            fi: 'Fixed isotropic inflation mismodels the elongated zebra shape, knocking it down before placement.',
            pp: 'PA-DRM fits the grasp-conditioned proxy and places the zebra cleanly onto the second shelf.',
          },
        },
        cow: {
          prompt: 'MuJoCo Simulation · "Set the cow down at the center of the second shelf" (Cluttered shelf)',
          stats: 'Batch outcomes — EH: 0/20 · FI: 0/20 · PA-DRM (PP): 17/20',
          videos: {
            eh: 'static/videos/sim_cow_eh.mp4',
            fi: 'static/videos/sim_cow_fi.mp4',
            pp: 'static/videos/sim_cow_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/sim_cow_eh.jpg',
            fi: 'static/images/posters/sim_cow_fi.jpg',
            pp: 'static/images/posters/sim_cow_pp.jpg',
          },
          badges: {
            eh: { text: '0/20 · Collision', cls: 'is-baseline' },
            fi: { text: '0/20 · Collision', cls: 'is-baseline' },
            pp: { text: '17/20 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand plans through tight clearance, dragging the cow into the shelf lip and dropping it.',
            fi: 'Fixed Inflation under-covers the cow legs/torso asymmetrically, causing shelf-edge contact.',
            pp: 'PA-DRM selects a payload-feasible goal and executes a smooth collision-free transport trajectory.',
          },
        },
        cat: {
          prompt: 'MuJoCo Simulation · "Place the cat on the second shelf" (Cluttered shelf)',
          stats: 'Batch outcomes — EH: 2/20 · FI: 0/20 · PA-DRM (PP): 20/20',
          videos: {
            eh: 'static/videos/sim_cat_eh.mp4',
            fi: 'static/videos/sim_cat_fi.mp4',
            pp: 'static/videos/sim_cat_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/sim_cat_eh.jpg',
            fi: 'static/images/posters/sim_cat_fi.jpg',
            pp: 'static/images/posters/sim_cat_pp.jpg',
          },
          badges: {
            eh: { text: '2/20 · Collision', cls: 'is-baseline' },
            fi: { text: '0/20 · Collision', cls: 'is-baseline' },
            pp: { text: '20/20 · Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand clips the lower shelf divider on lift/approach, knocking the cat onto the table.',
            fi: 'Fixed Inflation hits the upper shelf edge during insertion (0/20 across all repeats).',
            pp: 'PA-DRM achieves 20/20 success on the cluttered cat placement task with safe clearance.',
          },
        },
        knife: {
          prompt: 'MuJoCo Simulation · "Position the knife in the middle of shelf two" (Cluttered shelf)',
          stats: 'C1 frozen interface — EH collides & drops · FI rejects feasible goal · PA-DRM places cleanly',
          videos: {
            eh: 'static/videos/sim_knife_eh.mp4',
            fi: 'static/videos/sim_knife_fi.mp4',
            pp: 'static/videos/sim_knife_pp.mp4',
          },
          posters: {
            eh: 'static/images/posters/sim_knife_eh.jpg',
            fi: 'static/images/posters/sim_knife_fi.jpg',
            pp: 'static/images/posters/sim_knife_pp.jpg',
          },
          badges: {
            eh: { text: 'Collision', cls: 'is-baseline' },
            fi: { text: 'Rejected', cls: 'is-baseline' },
            pp: { text: 'Success', cls: 'is-ours-pill' },
          },
          notes: {
            eh: 'Empty-Hand ignores the protruding knife blade and collides during shelf insertion.',
            fi: 'Isotropic Fixed Inflation over-approximates the slender knife, rejecting feasible placement goals.',
            pp: 'PA-DRM captures the elongated knife orientation in P_hat and completes shelf placement cleanly.',
          },
        },
      },
    },
  };

  let currentDomain = 'real';
  let inView = false;
  let loadToken = 0;

  function playSlot(slot) {
    if (slot.plyr) {
      slot.plyr.muted = true;
      slot.plyr.loop = true;
      slot.plyr.play()?.catch?.(() => {});
    } else {
      slot.video.muted = true;
      slot.video.loop = true;
      slot.video.play().catch(() => {});
    }
  }

  function pauseSlot(slot) {
    if (slot.plyr) slot.plyr.pause();
    else slot.video.pause();
  }

  function playAllSynced() {
    Object.values(slots).forEach(playSlot);
  }

  function pauseAllSynced() {
    Object.values(slots).forEach(pauseSlot);
  }

  async function loadTask(domainKey, objKey) {
    const dom = domains[domainKey];
    if (!dom) return;
    const info = dom.items[objKey];
    if (!info) return;

    const myToken = ++loadToken;

    if (promptEl) {
      promptEl.textContent = info.prompt;
    }
    if (statusEl) {
      statusEl.textContent = info.stats;
    }

    ['eh', 'fi', 'pp'].forEach((method) => {
      const slot = slots[method];
      if (slot.badge && info.badges[method]) {
        slot.badge.textContent = info.badges[method].text;
        slot.badge.className = `video-outcome-badge ${info.badges[method].cls}`;
      }
      if (slot.note) {
        slot.note.textContent = info.notes[method];
      }
    });

    const supportsRange = await rangeSupportPromise;
    if (myToken !== loadToken) return;

    const resolvedUrls = await Promise.all(
      ['eh', 'fi', 'pp'].map((m) => getSeekableVideoUrl(info.videos[m], supportsRange))
    );
    if (myToken !== loadToken) return;

    ['eh', 'fi', 'pp'].forEach((method, idx) => {
      const slot = slots[method];
      const mediaSrc = resolvedUrls[idx];
      if (slot.plyr) {
        slot.plyr.source = {
          type: 'video',
          sources: [{ src: mediaSrc, type: 'video/mp4' }],
          poster: info.posters[method],
        };
        slot.plyr.muted = true;
        slot.plyr.loop = true;
      } else {
        slot.video.pause();
        slot.video.poster = info.posters[method];
        slot.video.src = mediaSrc;
        slot.video.loop = true;
        slot.video.muted = true;
        slot.video.currentTime = 0;
        slot.video.load();
      }
    });

    if (inView) {
      playAllSynced();
    }
  }

  function renderTaskButtons(domainKey, activeTask) {
    if (!taskTabsWrap) return;
    const dom = domains[domainKey];
    taskTabsWrap.innerHTML = '';
    dom.tasks.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `theater-obj-btn${t.key === activeTask ? ' is-active' : ''}`;
      btn.setAttribute('data-theater-obj', t.key);
      btn.textContent = t.label;
      btn.addEventListener('click', () => {
        taskTabsWrap.querySelectorAll('.theater-obj-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        loadTask(currentDomain, t.key);
      });
      taskTabsWrap.appendChild(btn);
    });
  }

  function setDomain(domainKey) {
    if (!domains[domainKey]) return;
    currentDomain = domainKey;
    theaterEl.classList.toggle('is-real', domainKey === 'real');
    theaterEl.classList.toggle('is-sim', domainKey === 'sim');

    domainButtons.forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-theater-domain') === domainKey);
    });

    const firstTask = domains[domainKey].defaultTask;
    renderTaskButtons(domainKey, firstTask);
    loadTask(domainKey, firstTask);
  }

  domainButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextDom = btn.getAttribute('data-theater-domain');
      if (nextDom && nextDom !== currentDomain) {
        setDomain(nextDom);
      }
    });
  });

  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      Object.values(slots).forEach((s) => {
        if (s.plyr) s.plyr.currentTime = 0;
        else s.video.currentTime = 0;
      });
      playAllSynced();
    });
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        inView = entries[0].isIntersecting;
        if (inView) playAllSynced();
        else pauseAllSynced();
      },
      { threshold: 0.2 }
    );
    obs.observe(theaterEl);
  }

  setDomain('real');
}

/* --------------------------------------------------------------------------
 * 3. Narrated Presentation Video Player (Plyr + Blob Seekable Fallback)
 * -------------------------------------------------------------------------- */
function initPresentationVideo(rangeSupportPromise) {
  const videoEl = document.getElementById('presentation-player');
  if (!videoEl) return;

  const player = typeof Plyr !== 'undefined'
    ? new Plyr(videoEl, {
        controls: [
          'play-large',
          'play',
          'progress',
          'current-time',
          'duration',
          'mute',
          'volume',
          'captions',
          'settings',
          'pip',
          'fullscreen',
        ],
        settings: ['captions', 'speed'],
        speed: { selected: 1, options: [0.75, 1, 1.25, 1.5, 2] },
        captions: { active: false, language: 'en', update: true },
        markers: {
          enabled: true,
          points: [
            { time: 0, label: 'Title' },
            { time: 9.2, label: 'Motivation: Feasibility Gap' },
            { time: 79.8, label: 'Problem Formulation' },
            { time: 124.1, label: 'Core Insight' },
            { time: 165.7, label: 'System Architecture' },
            { time: 205.5, label: 'Payload Proxy' },
            { time: 244.5, label: 'Goal Selection' },
            { time: 278.9, label: 'Failure Feedback' },
            { time: 315.1, label: 'Fixed-Goal & GT Mesh' },
            { time: 358.2, label: 'Full Pipeline' },
            { time: 389.8, label: 'Hardware & Ablation' },
            { time: 440.3, label: '2×3 Real-World Demo' },
            { time: 452.3, label: 'Conclusion' },
          ],
        },
      })
    : null;

  (async () => {
    const supportsRange = await rangeSupportPromise;
    if (supportsRange) return;

    const blobUrl = await getSeekableVideoUrl('static/videos/pa_drm_presentation.mp4', false);
    if (!blobUrl || blobUrl === 'static/videos/pa_drm_presentation.mp4') return;

    const savedTime = player ? player.currentTime : videoEl.currentTime;
    const wasPlaying = player ? player.playing : !videoEl.paused;

    if (player) {
      player.source = {
        type: 'video',
        sources: [{ src: blobUrl, type: 'video/mp4' }],
        poster: 'static/images/posters/presentation_poster.jpg',
        tracks: [
          {
            kind: 'captions',
            label: 'English',
            srclang: 'en',
            src: 'static/videos/pa_drm_presentation.vtt',
            default: false,
          },
        ],
      };
      player.once('loadedmetadata', () => {
        if (savedTime > 0.2) player.currentTime = savedTime;
        if (wasPlaying) player.play()?.catch?.(() => {});
      });
    } else {
      videoEl.src = blobUrl;
      videoEl.load();
      videoEl.addEventListener('loadedmetadata', () => {
        if (savedTime > 0.2) videoEl.currentTime = savedTime;
        if (wasPlaying) videoEl.play().catch(() => {});
      }, { once: true });
    }
  })();
}

/* --------------------------------------------------------------------------
 * 4. Accessible Benchmark Table Tabs
 * -------------------------------------------------------------------------- */
function initBenchmarkTabs() {
  const tabLinks = document.querySelectorAll('[data-tab-target]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('data-tab-target');
      if (!targetId) return;

      tabLinks.forEach((item) => {
        const li = item.closest('li');
        if (li) li.classList.remove('is-active');
        item.setAttribute('aria-selected', 'false');
      });

      const activeLi = link.closest('li');
      if (activeLi) activeLi.classList.add('is-active');
      link.setAttribute('aria-selected', 'true');

      tabPanels.forEach((panel) => {
        const isMatch = panel.id === targetId;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });
    });
  });
}

/* --------------------------------------------------------------------------
 * 5. Interactive Simulation Before/After Drag Slider
 * -------------------------------------------------------------------------- */
function initCompareSlider() {
  const stage = document.getElementById('compare-stage');
  const imgEh = document.getElementById('compare-img-eh');
  const imgPp = document.getElementById('compare-img-pp');
  const promptText = document.getElementById('compare-prompt-text');
  const taskButtons = document.querySelectorAll('[data-sim-task]');
  const viewToggle = document.getElementById('toggle-sim-view');
  const sliderShell = document.getElementById('sim-slider-shell');
  const overviewShell = document.getElementById('sim-overview-shell');

  if (!stage || !imgEh || !imgPp) return;

  const tasks = {
    zebra: {
      prompt: '(a) "Place the zebra on the second shelf"',
      eh: 'static/images/sim_pairs/zebra_eh.png',
      pp: 'static/images/sim_pairs/zebra_pp.png',
    },
    cracker: {
      prompt: '(b) "Put the cracker box on the right side of shelf two"',
      eh: 'static/images/sim_pairs/cracker_eh.png',
      pp: 'static/images/sim_pairs/cracker_pp.png',
    },
    cow: {
      prompt: '(c) "Set the cow down at the center of the second shelf"',
      eh: 'static/images/sim_pairs/cow_eh.png',
      pp: 'static/images/sim_pairs/cow_pp.png',
    },
    knife: {
      prompt: '(d) "Position the knife in the middle of shelf two"',
      eh: 'static/images/sim_pairs/knife_eh.png',
      pp: 'static/images/sim_pairs/knife_pp.png',
    },
    mug: {
      prompt: '(e) "Place the mug to the zebra\'s right"',
      eh: 'static/images/sim_pairs/mug_eh.png',
      pp: 'static/images/sim_pairs/mug_pp.png',
    },
    drill: {
      prompt: '(f) "Rest the power drill at the center of the second shelf"',
      eh: 'static/images/sim_pairs/drill_eh.png',
      pp: 'static/images/sim_pairs/drill_pp.png',
    },
  };

  let splitPct = 50;
  let dragging = false;

  function setSplit(pct) {
    splitPct = Math.max(4, Math.min(96, pct));
    stage.style.setProperty('--split', `${splitPct}%`);
    stage.setAttribute('aria-valuenow', String(Math.round(splitPct)));
  }

  function updateFromClientX(clientX) {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(pct);
  }

  stage.addEventListener('pointerdown', (e) => {
    dragging = true;
    stage.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  stage.addEventListener('pointermove', (e) => {
    if (dragging) updateFromClientX(e.clientX);
  });

  const endDrag = () => { dragging = false; };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setSplit(splitPct - 5); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setSplit(splitPct + 5); }
  });

  taskButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-sim-task');
      const task = tasks[key];
      if (!task) return;
      taskButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      imgEh.src = task.eh;
      imgPp.src = task.pp;
      if (promptText) promptText.textContent = task.prompt;
      setSplit(50);
    });
  });

  if (viewToggle && sliderShell && overviewShell) {
    viewToggle.addEventListener('click', () => {
      const showOverview = overviewShell.hidden;
      overviewShell.hidden = !showOverview;
      sliderShell.hidden = showOverview;
      viewToggle.innerHTML = showOverview
        ? '<i class="fas fa-sliders-h mr-1" aria-hidden="true"></i> Switch to Interactive Drag Slider'
        : '<i class="fas fa-th mr-1" aria-hidden="true"></i> View All 6 Pairs Figure';
    });
  }

  setSplit(50);
}

/* --------------------------------------------------------------------------
 * 6. Lightbox & BibTeX Copy
 * -------------------------------------------------------------------------- */
function initLightbox() {
  const modal = document.getElementById('image-lightbox');
  const modalImg = document.getElementById('lightbox-image');
  const modalCaption = document.getElementById('lightbox-caption');
  const zoomables = document.querySelectorAll('.zoomable-figure');

  const closeLightbox = () => {
    if (!modal) return;
    modal.classList.remove('is-active');
    document.documentElement.classList.remove('is-clipped');
    if (modalImg) modalImg.removeAttribute('src');
  };

  const openLightbox = (figureEl) => {
    if (!modal || !modalImg) return;
    const img = figureEl.querySelector('img');
    if (!img) return;
    modalImg.src = img.src;
    modalImg.alt = img.alt || '';
    if (modalCaption) {
      modalCaption.textContent = figureEl.getAttribute('data-caption') || img.alt || '';
    }
    modal.classList.add('is-active');
    document.documentElement.classList.add('is-clipped');
  };

  zoomables.forEach((fig) => {
    fig.addEventListener('click', () => openLightbox(fig));
    fig.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(fig);
      }
    });
  });

  if (modal) {
    modal.querySelectorAll('.modal-background, .modal-close').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && modal.classList.contains('is-active')) {
      closeLightbox();
    }
  });
}

function initBibtexCopy() {
  const copyBtn = document.getElementById('copy-bibtex-btn');
  const bibtexCode = document.getElementById('bibtex-code');

  const showCopiedState = () => {
    if (!copyBtn) return;
    const label = copyBtn.querySelector('.copy-label');
    const icon = copyBtn.querySelector('i');
    if (label) label.textContent = 'Copied!';
    if (icon) icon.className = 'fas fa-check';
    copyBtn.classList.add('is-success');
    window.setTimeout(() => {
      if (label) label.textContent = 'Copy BibTeX';
      if (icon) icon.className = 'far fa-copy';
      copyBtn.classList.remove('is-success');
    }, 2200);
  };

  if (copyBtn && bibtexCode) {
    copyBtn.addEventListener('click', async () => {
      const text = bibtexCode.textContent.trim();
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          showCopiedState();
          return;
        }
      } catch (_err) {
        // Fallback below
      }

      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        showCopiedState();
      } finally {
        document.body.removeChild(textarea);
      }
    });
  }
}
