const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ring = document.getElementById('ring');
const ringCenter = document.getElementById('ringCenter');
const heroStage = document.getElementById('heroStage');
const heroEl = document.getElementById('home');
const heroParticles = heroEl ? heroEl.querySelector('.hero-particles') : null;
const heroSticky = document.querySelector('.hero-sticky');
const heroCopy = heroEl ? heroEl.querySelector('.hero-copy') : null;
const blackVeil = document.getElementById('blackVeil');
const ringCanvas = document.getElementById('ring-canvas');
const rCtx = ringCanvas ? ringCanvas.getContext('2d', { alpha: true }) : null;
const HERO_SHOWCASE_END = 0.75;
const HERO_SPIN_HOLD = 0.45;

let heroPointerX = 50;
let heroPointerY = 18;
let heroGlowX = 50;
let heroGlowY = 18;
let heroGlowRunning = false;

function updateHeroGlow() {
  heroGlowX += (heroPointerX - heroGlowX) * 0.045;
  heroGlowY += (heroPointerY - heroGlowY) * 0.045;

  if (heroEl) {
    heroEl.style.setProperty('--glow-x', `${heroGlowX.toFixed(2)}%`);
    heroEl.style.setProperty('--glow-y', `${heroGlowY.toFixed(2)}%`);
  }

  if (Math.abs(heroPointerX - heroGlowX) + Math.abs(heroPointerY - heroGlowY) > 0.05) {
    requestAnimationFrame(updateHeroGlow);
  } else {
    heroGlowRunning = false;
  }
}

function startHeroGlow() {
  if (!heroGlowRunning) {
    heroGlowRunning = true;
    requestAnimationFrame(updateHeroGlow);
  }
}

if (heroEl && !still) {
  heroEl.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = heroEl.getBoundingClientRect();
    heroPointerX = 50 + ((event.clientX - rect.left) / rect.width - 0.5) * 28;
    heroPointerY = 18 + ((event.clientY - rect.top) / rect.height) * 24;
    startHeroGlow();
  });

  heroEl.addEventListener('pointerleave', () => {
    heroPointerX = 50;
    heroPointerY = 18;
    startHeroGlow();
  });
}

const cols = ['#ff4a1c', '#ffd08a', '#2fe0b0', '#a78bfa', '#ffffff'];
const streakCols = ['#2fe0b0', '#ffd08a', '#e879f9', '#ff6a1a', '#67e8f9', '#fde047'];

const hash = n => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

// Pre-render soft bokeh sprites offscreen once
const BOKEH_SPRITES = streakCols.map(color => {
  const off = document.createElement('canvas');
  off.width = off.height = 64;
  const c = off.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, color);
  g.addColorStop(0.45, color + '66');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return off;
});

// 120 crisp target ring ticks
const RING_TICKS = Array.from({ length: 120 }, (_, i) => ({
  angle: (i * 3 * Math.PI) / 180,
  r2: 150 + 14 + ((i * 37) % 26),
  color: cols[i % 5]
}));

const STREAKS_BY_COLOR = streakCols.map(() => []);
for (let i = 0; i < 144; i++) {
  const colorIdx = Math.floor(hash(i * 6.83 + 31) * streakCols.length);
  STREAKS_BY_COLOR[colorIdx].push({
    cos: Math.cos(hash(i * 1.37 + 2) * Math.PI * 2),
    sin: Math.sin(hash(i * 1.37 + 2) * Math.PI * 2),
    offset: hash(i * 2.13 + 7),
    speed: 0.7 + hash(i * 3.17 + 11) * 0.85,
    lenScale: 0.55 + hash(i * 5.71 + 23) * 0.85
  });
}

const BOKEH_ORBS = Array.from({ length: 26 }, (_, i) => ({
  cos: Math.cos(hash(i * 1.91 + 41) * Math.PI * 2),
  sin: Math.sin(hash(i * 1.91 + 41) * Math.PI * 2),
  offset: hash(i * 2.71 + 53),
  size: 32 + hash(i * 3.89 + 67) * 68,
  colorIdx: Math.floor(hash(i * 4.61 + 79) * streakCols.length)
}));

ring.innerHTML = `<g id="rg">${RING_TICKS.map(tk =>
  `<line x1="${Math.cos(tk.angle) * 150}" y1="${Math.sin(tk.angle) * 150}" x2="${Math.cos(tk.angle) * tk.r2}" y2="${Math.sin(tk.angle) * tk.r2}" stroke="${tk.color}" stroke-width="2.5" stroke-linecap="round"/>`
).join('')}</g>`;

// Complete 10 Clinical AI Systems (Sourced from Research & Development.md)
const SYSTEM_CARDS = [
  {
    name: 'Aidoc',
    fullTitle: 'Aidoc – AI Medical Imaging and Patient Care',
    domain: 'Medical Imaging',
    mark: 'AI',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.aidoc.com&size=256',
    desc: 'Detects urgent conditions like strokes and brain aneurysms on scans and alerts care teams right away.',
    purpose: 'Aidoc is an AI healthcare platform used across radiology, heart care, and brain/blood vessel care to help medical teams recognize urgent findings, respond to critical cases, and improve patient care coordination.',
    functions: [
      'Analyzes medical scans to identify possible health problems.',
      'Helps detect signs of stroke, brain aneurysms, and blood vessel problems.',
      'Sends real-time alerts to healthcare teams when urgent findings are detected.',
      'Helps doctors communicate, coordinate treatment, and support patient follow-up across hospital systems.'
    ],
    helps: 'Helps doctors review scans and identify cases needing immediate attention while improving team communication—reducing delays in medical assessment and treatment.',
    pros: [
      'Helps doctors identify urgent cases',
      'Supports faster communication between medical teams',
      'Makes patient management more organized',
      'Helps reduce delays in reviewing important scans'
    ],
    cons: [
      'AI may sometimes produce incorrect findings',
      'Doctors still need to review the results',
      'Requires compatible hospital systems',
      'Installation and maintenance may be costly'
    ],
    tech: 'Medical image analysis, machine learning, and automated alerts',
    url: 'https://www.aidoc.com/'
  },
  {
    name: 'Lunit',
    fullTitle: 'Lunit – AI for Cancer Detection and Care',
    domain: 'Medical Imaging',
    mark: 'LU',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.lunit.io&size=256',
    desc: 'Examines chest X-rays, mammograms, and tissue samples to spot early signs of cancer.',
    purpose: 'Lunit uses AI to help doctors detect cancer and examine medical images for cancer screening and treatment research, supporting earlier detection and informed clinical decisions.',
    functions: [
      'Analyzes chest X-rays and mammograms.',
      'Helps identify possible signs of breast cancer and other chest abnormalities.',
      'Assists doctors in reviewing medical images during cancer screening.',
      'Analyzes cancer tissue images to support treatment research and planning.'
    ],
    helps: 'Helps doctors examine medical images and identify possible signs of cancer that may need further testing, supporting earlier detection and better-informed medical decisions.',
    pros: [
      'Supports cancer screening and early detection',
      'Helps doctors review medical images more efficiently',
      'Provides additional information for cancer research',
      'Offers different AI tools for cancer care'
    ],
    cons: [
      'AI may sometimes produce incorrect findings',
      'Doctors still need to confirm the results',
      'Some tools require specialized medical equipment',
      'Not all products are available in every country'
    ],
    tech: 'Deep learning, medical image analysis, and AI-based tissue analysis',
    url: 'https://www.lunit.io/en/'
  },
  {
    name: 'Gleamer',
    fullTitle: 'Gleamer – AI Medical Imaging',
    domain: 'Medical Imaging',
    mark: 'GL',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.gleamer.ai&size=256',
    desc: 'Specialized X-ray, CT, and mammogram tools (BoneView, ChestView, LungCT, BreastView) for fast detection.',
    purpose: 'Gleamer develops AI tools across X-rays, CT scans, mammograms, and MRI scans to support abnormality detection and make medical image review more efficient.',
    functions: [
      'BoneView: Helps detect possible bone fractures in X-ray images.',
      'ChestView & LungCT: Analyzes chest X-rays and CT scans for abnormalities and lung nodules.',
      'BoneMetrics: Measures bones and joints in medical images automatically.',
      'BreastView & AutoReport: Assists mammogram review and prepares draft imaging reports.'
    ],
    helps: 'Helps doctors examine medical images efficiently and reduces time spent on repetitive measurements and draft reports so injuries or illnesses are assessed earlier.',
    pros: [
      'Helps doctors identify possible abnormalities',
      'Supports faster medical image review',
      'Reduces time spent on certain medical tasks',
      'Offers different AI tools for various examinations'
    ],
    cons: [
      'AI may sometimes produce incorrect results',
      'Doctors still need to review the findings',
      'Requires compatible medical imaging systems',
      'Some products may not be available in every healthcare facility'
    ],
    tech: 'Deep learning, medical image analysis, automated measurements, and AI-assisted reporting',
    url: 'https://www.gleamer.ai/'
  },
  {
    name: 'Eko SENSORA',
    fullTitle: 'Eko Health – SENSORA (AI Heart Monitoring)',
    domain: 'Heart & Vitals',
    mark: 'EK',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.ekohealth.com&size=256',
    desc: 'Pairs with digital stethoscopes to detect atrial fibrillation, heart murmurs, and low pumping ability.',
    purpose: 'SENSORA works with compatible digital stethoscopes to analyze heart sounds and electrical signals, supporting heart examinations and identifying patients who need further testing.',
    functions: [
      'Analyzes heart sounds and electrical signals from the heart.',
      'Helps detect atrial fibrillation, a type of irregular heartbeat.',
      'Identifies certain heart murmurs that may be linked to heart problems.',
      'Identifies signs of reduced heart pumping ability and displays results for clinicians.'
    ],
    helps: 'Helps doctors identify possible heart conditions during routine checkups, supporting earlier follow-up testing when signs of a heart problem appear.',
    pros: [
      'Helps identify certain heart problems',
      'Provides results during medical examinations',
      'Supports earlier assessment of heart conditions',
      'Can be used with compatible digital stethoscopes'
    ],
    cons: [
      'Cannot detect every heart condition',
      'Requires compatible medical devices',
      'Doctors still need to review the findings',
      'Software is intended for specific patient groups and medical settings'
    ],
    tech: 'Machine learning, heart sound analysis, and electrical signal analysis',
    url: 'https://www.ekohealth.com/pages/sensora'
  },
  {
    name: 'Heartflow',
    fullTitle: 'Heartflow Analysis (AI Heart Scan Analysis)',
    domain: 'Heart & Vitals',
    mark: 'HF',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.heartflow.com&size=256',
    desc: 'Builds a 3D model of heart arteries from a CT scan to check how plaque affects blood flow.',
    purpose: 'Heartflow Analysis uses existing CT scan images to create a detailed 3D model of the heart’s arteries and help doctors assess coronary artery disease.',
    functions: [
      'Analyzes CT scan images of the heart’s arteries.',
      'Creates detailed 3D models of the coronary arteries.',
      'Helps identify and assess plaque buildup in the arteries.',
      'Estimates how narrowed arteries affect blood flow to support treatment planning.'
    ],
    helps: 'Helps doctors understand possible artery blockages and blood flow non-invasively, guiding decisions on whether additional tests or treatments are needed.',
    pros: [
      'Provides detailed information about heart arteries',
      'Helps doctors assess coronary artery disease',
      'Supports decisions about further testing and treatment',
      'Uses information from an existing CT scan'
    ],
    cons: [
      'Requires a suitable CT scan',
      'Is not intended for every patient or heart condition',
      'Image quality can affect the analysis',
      'Doctors must review the results together with other medical information'
    ],
    tech: 'Artificial intelligence, 3D modeling, and computer-based blood flow analysis',
    url: 'https://www.heartflow.com/'
  },
  {
    name: 'Ultromics EchoGo',
    fullTitle: 'Ultromics – EchoGo (AI Heart Disease Detection)',
    domain: 'Heart & Vitals',
    mark: 'UL',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.ultromics.com&size=256',
    desc: 'Reviews heart ultrasound scans to catch subtle heart failure (HFpEF) and cardiac amyloidosis.',
    purpose: 'EchoGo analyzes ultrasound images of the heart to help doctors recognize specific heart conditions—including HFpEF heart failure and cardiac amyloidosis—and decide on further testing.',
    functions: [
      'Analyzes ultrasound images (echocardiograms) of the heart.',
      'Helps identify signs of HFpEF, a type of heart failure.',
      'Screens for possible signs of cardiac amyloidosis (abnormal protein buildup).',
      'Provides AI findings that doctors can use during heart assessment.'
    ],
    helps: 'Helps doctors recognize tricky heart conditions that are difficult to spot on routine exams, supporting earlier medical assessment and follow-up tests.',
    pros: [
      'Helps identify certain types of heart disease',
      'Supports heart ultrasound examinations',
      'Provides additional information for doctors',
      'May help reduce delays in assessing specific heart conditions'
    ],
    cons: [
      'Does not detect every heart condition',
      'Requires suitable heart ultrasound images',
      'AI findings are not enough to confirm a diagnosis',
      'Doctors must consider the results together with other medical tests'
    ],
    tech: 'Deep learning and ultrasound image analysis',
    url: 'https://www.ultromics.com/'
  },
  {
    name: 'LumineticsCore',
    fullTitle: 'Digital Diagnostics – LumineticsCore (AI Eye Disease Detection)',
    domain: 'Early Screening',
    mark: 'LC',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.digitaldiagnostics.com&size=256',
    desc: 'Checks retinal eye scans in adults with diabetes to catch diabetic retinopathy early.',
    purpose: 'Designed for adults aged 22+ with diabetes (not previously diagnosed with diabetic retinopathy) to make eye screening accessible right during routine appointments.',
    functions: [
      'Analyzes images taken of the back of the eyes (retina).',
      'Detects signs of more than mild diabetic retinopathy.',
      'Provides screening results without requiring a specialist to interpret each image.',
      'Identifies patients who need further examination by an eye doctor.'
    ],
    helps: 'Allows healthcare providers to screen eligible patients with diabetes on the spot during clinic visits, catching diabetic eye disease earlier without long waits.',
    pros: [
      'Provides quick screening results',
      'Supports early detection of diabetic eye disease',
      'Makes eye screening more accessible',
      'Can provide results without a specialist reviewing every image'
    ],
    cons: [
      'Only intended for certain patients with diabetes',
      'Cannot detect every type of eye disease',
      'May sometimes produce incorrect results',
      'Does not replace a complete eye examination'
    ],
    tech: 'Machine learning and AI image analysis',
    url: 'https://www.digitaldiagnostics.com/products/eye-disease/lumineticscore/'
  },
  {
    name: 'Skin Analytics DERM',
    fullTitle: 'Skin Analytics – DERM (AI Skin Cancer Detection)',
    domain: 'Early Screening',
    mark: 'SA',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://skin-analytics.com&size=256',
    desc: 'Assesses close-up photos of moles and skin spots to flag skin cancer and prioritize specialist care.',
    purpose: 'DERM examines detailed images of moles and skin spots to identify possible signs of skin cancer and help clinical teams route patients to the right level of care.',
    functions: [
      'Analyzes detailed images of moles and other skin spots.',
      'Checks for possible signs of skin cancer.',
      'Assesses whether a skin concern appears low-risk or needs further medical review.',
      'Helps healthcare teams decide which patients should see a skin specialist.'
    ],
    helps: 'Reduces unnecessary specialist appointments for low-risk skin spots while helping patients with possible skin cancer receive urgent assessment sooner.',
    pros: [
      'Supports the detection of possible skin cancer',
      'Helps reduce waiting times in some healthcare settings',
      'Makes skin screening more efficient',
      'Helps healthcare teams prioritize patients who need specialist care'
    ],
    cons: [
      'May sometimes produce incorrect results',
      'Requires suitable images for proper analysis',
      'Cannot assess every type of skin condition',
      'Patients with suspicious findings still need specialist examination and tests'
    ],
    tech: 'Deep learning and AI image analysis',
    url: 'https://skin-analytics.com/'
  },
  {
    name: 'Ibex AI',
    fullTitle: 'Ibex Medical Analytics – Ibex AI Platform (Cancer Detection)',
    domain: 'Early Screening',
    mark: 'IB',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://ibex-ai.com&size=256',
    desc: 'Helps pathologists review digital biopsy slides for breast, prostate, and stomach cancers.',
    purpose: 'Ibex analyzes digital images of tissue biopsy samples to help specialists identify cancer cells, review critical findings efficiently, and support accurate diagnosis.',
    functions: [
      'Analyzes digital images of tissue samples.',
      'Helps identify possible signs of cancer.',
      'Supports the examination of breast, prostate, and stomach cancers.',
      'Assists specialists in reviewing findings and prioritizing cases needing closer inspection.'
    ],
    helps: 'Helps pathologists review biopsy slides more consistently and efficiently, supporting timely cancer diagnosis and informed treatment planning for patients.',
    pros: [
      'Supports cancer detection and diagnosis',
      'Helps specialists review tissue samples more efficiently',
      'Provides additional information during cancer assessment',
      'May help improve the consistency of medical reviews'
    ],
    cons: [
      'AI may sometimes miss abnormalities or produce incorrect findings',
      'Requires digital imaging equipment for tissue samples',
      'Specialists still need to review and confirm the findings',
      'Some products are not approved for clinical use in every country'
    ],
    tech: 'Deep learning, digital tissue image analysis, and machine learning',
    url: 'https://ibex-ai.com/solutions/'
  },
  {
    name: 'Abridge',
    fullTitle: 'Abridge – AI Healthcare Assistant',
    domain: 'Clinical Assistant',
    mark: 'AB',
    logo: 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.abridge.com&size=256',
    desc: 'Turns doctor–patient conversations into organized medical notes so doctors spend less time typing.',
    purpose: 'Abridge assists healthcare professionals before, during, and after patient consultations by summarizing patient records and turning visit conversations into structured notes.',
    functions: [
      'Reviews patient records and summarizes important information before appointments.',
      'Uses AI to turn doctor-patient conversations into medical notes.',
      'Provides relevant patient information during consultations.',
      'Helps prepare medical records, patient summaries, and follow-up documents.'
    ],
    helps: 'Cuts down repetitive documentation so doctors can focus face-to-face on listening to patient concerns and explaining medical needs clearly.',
    pros: [
      'Reduces time spent on medical documentation',
      'Helps organize patient records',
      'Allows doctors to focus more on patient care',
      'Supports communication among healthcare teams'
    ],
    cons: [
      'AI may sometimes misunderstand conversations',
      'Generated notes may contain incorrect information',
      'Doctors still need to review and correct the notes',
      'Patient information must be kept private and secure'
    ],
    tech: 'Speech recognition, generative AI, and language processing',
    url: 'https://www.abridge.com/'
  }
];

// Populate AI Health Hub Constellation
const HUB_LAYOUT = [
  { x: '17%', y: '17%', w: 228, h: 192, rot: '-12deg', dx: '-34vw', dy: '-28vh', spin: '-20deg', theme: 't-orange' },
  { x: '35%', y: '24%', w: 132, h: 152, rot: '6deg',   dx: '-14vw', dy: '-34vh', spin: '15deg',  theme: 't-light'  },
  { x: '50%', y: '6%',  w: 174, h: 210, rot: '-2deg',  dx: '0vw',   dy: '-38vh', spin: '-10deg', theme: 't-orange' },
  { x: '82%', y: '18%', w: 276, h: 186, rot: '11deg',  dx: '36vw',  dy: '-30vh', spin: '22deg',  theme: 't-dark'   },
  { x: '10%', y: '53%', w: 146, h: 188, rot: '5deg',   dx: '-40vw', dy: '2vh',   spin: '-16deg', theme: 't-dark'   },
  { x: '89%', y: '54%', w: 152, h: 196, rot: '-6deg',  dx: '40vw',  dy: '4vh',   spin: '18deg',  theme: 't-mint'   },
  { x: '18%', y: '81%', w: 224, h: 168, rot: '10deg',  dx: '-32vw', dy: '34vh',  spin: '20deg',  theme: 't-light'  },
  { x: '41%', y: '80%', w: 134, h: 142, rot: '-7deg',  dx: '-8vw',  dy: '36vh',  spin: '-14deg', theme: 't-light'  },
  { x: '64%', y: '79%', w: 128, h: 128, rot: '8deg',   dx: '14vw',  dy: '34vh',  spin: '16deg',  theme: 't-dark'   },
  { x: '82%', y: '80%', w: 208, h: 184, rot: '-11deg', dx: '34vw',  dy: '32vh',  spin: '-22deg', theme: 't-orange' }
];

const hubField = document.getElementById('hubField');
if (hubField) {
  hubField.innerHTML = SYSTEM_CARDS.map((sys, i) => {
    const pos = HUB_LAYOUT[i];
    const ex = parseFloat(pos.x) <= 50 ? '-68vw' : '68vw';
    return `
      <button type="button" class="hub-node ${pos.theme}" data-sys="${i}"
        style="--x:${pos.x};--y:${pos.y};--w:${pos.w}px;--h:${pos.h}px;--rot:${pos.rot};--dx:${pos.dx};--dy:${pos.dy};--spin:${pos.spin};--ex:${ex}">
        <div class="hub-card">
          <div class="hub-logo">
            <img src="${sys.logo}" alt="${sys.name} logo" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">
            <span>${sys.mark}</span>
          </div>
          <p class="hub-desc">${sys.desc}<br><strong>Click for full R&amp;D profile →</strong></p>
        </div>
        <span class="hub-caption">${sys.name}</span>
      </button>
    `;
  }).join('');
}

// Open Full R&D Research Modal when a Constellation Card, Tablet Card, or Hero Pill is clicked
const modal = document.getElementById('modal');
const mClose = document.getElementById('mClose');

function openSystemModal(index) {
  const sys = SYSTEM_CARDS[index];
  if (!sys || !modal) return;

  document.getElementById('mDom').textContent = `${sys.domain} · Clinical AI System`;
  document.getElementById('mTitle').textContent = sys.fullTitle;
  document.getElementById('mBody').innerHTML = `
    <div class="m-sec">
      <h4>Purpose</h4>
      <p>${sys.purpose}</p>
    </div>
    <div class="m-sec">
      <h4>Key Functions</h4>
      <ul>${sys.functions.map(fn => `<li>${fn}</li>`).join('')}</ul>
    </div>
    <div class="m-sec">
      <h4>How It Helps Doctors &amp; Patients</h4>
      <p>${sys.helps}</p>
    </div>
    <div class="m-grid2">
      <div class="m-sec">
        <h4>Advantages</h4>
        <ul>${sys.pros.map(pro => `<li>${pro}</li>`).join('')}</ul>
      </div>
      <div class="m-sec">
        <h4>Disadvantages &amp; Limits</h4>
        <ul>${sys.cons.map(con => `<li>${con}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="m-foot">
      <span class="m-tech">Tech: ${sys.tech}</span>
      <a class="m-link" href="${sys.url}" target="_blank" rel="noopener noreferrer">Official Site ↗</a>
    </div>
  `;
  modal.showModal();
}

if (modal) {
  document.addEventListener('click', e => {
    const node = e.target.closest('.hub-node, .exp-pill, .hp');
    if (!node || node.dataset.sys === undefined) return;
    e.preventDefault();
    openSystemModal(Number(node.dataset.sys));
  });

  mClose?.addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.close();
  });
}

// Tablet Showcase Data & Views
const CAT = { imaging: '#ff4a1c', heart: '#2fe0b0', screening: '#ffd08a', workflow: '#a78bfa' };
const order = ['imaging', 'imaging', 'imaging', 'heart', 'heart', 'heart', 'screening', 'screening', 'screening', 'workflow'];
const seg = order.map(c => `<i style="background:${CAT[c]}"></i>`).join('');

let ticks = '';
for (let i = 0; i < 60; i++) {
  const a = (i * 6 * Math.PI) / 180;
  const r2 = 62 + 10 + ((i * 29) % 18);
  ticks += `<line x1="${Math.cos(a) * 62}" y1="${Math.sin(a) * 62}" x2="${Math.cos(a) * r2}" y2="${Math.sin(a) * r2}" stroke="${CAT[order[Math.floor(i / 6)]]}" stroke-width="2.5" stroke-linecap="round"/>`;
}

const legend = [
  ['Medical imaging', 3, 'imaging'],
  ['Heart care', 3, 'heart'],
  ['Screening', 3, 'screening'],
  ['Clinical assistant', 1, 'workflow']
].map(([n, c, k]) => `<span><i style="background:${CAT[k]}"></i>${n} ${c}</span>`).join('');

const card = (cls, inner, img = '') =>
  `<div class="bc ${cls}"${img ? ` style="--img:url('${img}')"` : ''}>${inner}</div>`;

const LITERACY_TOPICS = [
  {
    id: 'oversight',
    label: 'Human oversight',
    tag: 'CC 100 R&D Guide · 10 Clinical AI Platforms',
    title: 'AI assists, doctors still decide',
    intro: 'None of the 10 AI tools in our study replace a doctor. Each system acts like a fast second pair of eyes that highlights patterns or organizes notes, while a licensed doctor checks every result before making a diagnosis.',
    metricName: 'Doctor verification',
    metricSub: 'Required before treatment',
    status: 'Always required',
    statusSub: '10 of 10 tools',
    markerPct: 90,
    listTitle: 'How doctors and AI work together in real clinics:',
    steps: [
      'Urgent scan alerts: Aidoc flags possible strokes on brain CT scans so radiologists review them faster.',
      'Cancer screening: Lunit and Ibex highlight suspicious spots on X-rays and tissue slides for specialists to confirm.',
      'Early checkups: LumineticsCore spots signs of diabetes eye damage and refers patients to an eye doctor.',
      'Visit notes: Abridge drafts medical notes from clinic talks, and the doctor reviews and edits them.'
    ],
    calloutTitle: 'Key takeaway for students and patients',
    calloutBody: 'AI helps medical teams work faster and stay organized, but humans always make the final medical call.',
    chartTitle: '4-Step Clinical Workflow (All 10 Systems)',
    chartBadge: 'Doctor signs off at Step 3',
    chartType: 'flow',
    bars: [
      { label: '1. Patient test', val: 'Input', h: 38 },
      { label: '2. AI flags', val: 'Assist', h: 62 },
      { label: '3. MD checks', val: 'Verify', h: 86 },
      { label: '4. Care plan', val: 'Decide', h: 100 }
    ]
  },
  {
    id: 'limitations',
    label: 'AI limitations',
    tag: 'CC 100 R&D Guide · Accuracy & Boundaries',
    title: 'Clinical AI is helpful, not perfect',
    intro: 'Every AI system in our research can make mistakes. Models can raise false alarms, miss rare conditions, or mishear words during a checkup, which is why doctors never rely on AI alone.',
    metricName: 'Independent accuracy',
    metricSub: 'Using AI without human review',
    status: 'Needs review',
    statusSub: 'Flagged in all 10 guides',
    markerPct: 62,
    listTitle: 'Common limits found across our 10 R&D profiles:',
    steps: [
      'False flags or missed signs: Imaging tools like Gleamer, Lunit, and Ibex can occasionally misread a scan or biopsy.',
      'Narrow focus: Tools like Eko SENSORA and LumineticsCore only check for specific conditions, not every disease.',
      'Speech errors: Abridge may mishear medical words during a visit, so doctors must proofread every note.',
      'Needs full context: Heartflow and Ultromics EchoGo must be combined with physical exams and other lab tests.'
    ],
    calloutTitle: 'Why AI cannot work alone',
    calloutBody: 'An AI score is only one clue. Doctors combine it with your health history and symptoms before deciding.',
    chartTitle: 'Common Limits Across the 10 Researched Tools',
    chartBadge: 'Out of 10 systems',
    chartType: 'bar',
    bars: [
      { label: 'Needs MD check', val: '10 / 10', h: 100 },
      { label: 'Can misread', val: '8 / 10', h: 80 },
      { label: 'Special gear', val: '7 / 10', h: 70 },
      { label: 'Specific group', val: '6 / 10', h: 60 }
    ]
  },
  {
    id: 'hardware',
    label: 'Input & hardware',
    tag: 'CC 100 R&D Guide · Data & Equipment',
    title: 'Good AI results need clear inputs',
    intro: 'Medical AI only works well when given sharp images, clean audio, and compatible hospital gear. Blurry scans or unsupported devices can lower accuracy or stop the tool from running.',
    metricName: 'Scan & device quality',
    metricSub: 'Needed for reliable AI output',
    status: 'Essential',
    statusSub: 'Hardware-dependent',
    markerPct: 78,
    listTitle: 'What each type of AI needs to work properly:',
    steps: [
      'Clear CT and X-ray scans: Heartflow and Aidoc need high-quality hospital scans to map arteries or spot strokes.',
      'Digital stethoscopes: Eko SENSORA only works when paired with compatible digital heart monitors.',
      'Sharp close-up photos: Skin Analytics DERM and LumineticsCore need clear skin or eye images to screen safely.',
      'Digital lab scanners: Ibex requires tissue biopsies to be digitized before AI can inspect the cells.'
    ],
    calloutTitle: 'Clear input, clearer insight',
    calloutBody: 'Even the smartest medical software cannot fix a blurry X-ray or a noisy stethoscope recording.',
    chartTitle: 'Primary Input Used by the 10 Systems',
    chartBadge: '10 platforms total',
    chartType: 'bar',
    bars: [
      { label: 'CT & X-ray scans', val: '4 tools', h: 92 },
      { label: 'Photos & slides', val: '3 tools', h: 70 },
      { label: 'Heart signals', val: '2 tools', h: 48 },
      { label: 'Visit audio', val: '1 tool', h: 26 }
    ]
  },
  {
    id: 'privacy',
    label: 'Scope & privacy',
    tag: 'CC 100 R&D Guide · Eligibility & Safety',
    title: 'Built for specific patients & strict privacy',
    intro: 'Clinical AI tools are tested for specific age groups, conditions, and clinic settings. Hospitals must also protect patient records and follow local health approvals before using them.',
    metricName: 'Patient privacy & eligibility',
    metricSub: 'Clinical safety standards',
    status: 'Protected',
    statusSub: 'Strict clinical rules',
    markerPct: 84,
    listTitle: 'Important safety rules from our 10 R&D guides:',
    steps: [
      'Specific patient groups: LumineticsCore is meant for adults aged 22+ with diabetes who have not been diagnosed yet.',
      'Targeted heart checks: Ultromics EchoGo and Heartflow focus on specific heart conditions rather than general checkups.',
      'Country approvals vary: Some tools from Lunit and Ibex are only cleared for clinical use in certain countries.',
      'Data security matters: Platforms like Abridge and Aidoc handle sensitive medical records that must stay private.'
    ],
    calloutTitle: 'How LAMBING stays safe',
    calloutBody: 'LAMBING is a student health literacy guide. It explains how these tools work without collecting personal medical data.',
    chartTitle: 'Where the 10 AI Systems Are Used',
    chartBadge: 'By care setting',
    chartType: 'bar',
    bars: [
      { label: 'Hospital imaging', val: '4 tools', h: 92 },
      { label: 'Heart clinics', val: '3 tools', h: 70 },
      { label: 'Routine screen', val: '2 tools', h: 48 },
      { label: 'Clinic visits', val: '1 tool', h: 26 }
    ]
  },
  {
    id: 'tech',
    label: 'Core AI tech',
    tag: 'CC 100 R&D Guide · How the Software Works',
    title: 'Four core technologies power these tools',
    intro: 'Instead of one single AI, healthcare uses four specialized methods. Each method is matched to a specific medical task, from reading X-rays and heart waves to 3D artery modeling and visit notes.',
    metricName: 'Specialized medical AI',
    metricSub: 'Trained on clinical datasets',
    status: '4 core methods',
    statusSub: 'Matched to task',
    markerPct: 88,
    listTitle: 'The four AI methods found in our R&D database:',
    steps: [
      'Deep learning & vision: Reads X-rays, ultrasound videos, skin spots, and tissue slides (Lunit, Gleamer, DERM, EchoGo, Ibex).',
      'Machine learning & signals: Analyzes heart sounds, electrical waves, retinal photos, and urgent alerts (Aidoc, SENSORA, LumineticsCore).',
      '3D blood flow modeling: Turns heart CT scans into a 3D artery map to estimate blood flow (Heartflow).',
      'Speech & language AI: Listens to doctor-patient talks and organizes them into clean notes (Abridge).'
    ],
    calloutTitle: 'Purpose-built, not general chat',
    calloutBody: 'Unlike general chatbots, these clinical tools are trained and tested for narrow medical tasks.',
    chartTitle: 'AI Methods Used Across the 10 Platforms',
    chartBadge: 'Some tools use 2 methods',
    chartType: 'bar',
    bars: [
      { label: 'Deep vision', val: '6 tools', h: 95 },
      { label: 'Signal & ML', val: '4 tools', h: 65 },
      { label: '3D flow model', val: '1 tool', h: 22 },
      { label: 'Speech & NLP', val: '1 tool', h: 22 }
    ]
  }
];

function renderLiteracyTopic(topic) {
  const chartBody = topic.chartType === 'flow'
    ? (() => {
        const coords = [
          { x: 55, y: 58 },
          { x: 182, y: 42 },
          { x: 308, y: 24 },
          { x: 435, y: 14 }
        ];
        const pts = coords.map(c => `${c.x},${c.y}`).join(' ');
        const area = `55,72 ${pts} 435,72`;
        return `
          <svg viewBox="0 0 490 90" class="lit-svg" role="img" aria-label="${topic.chartTitle}">
            <defs>
              <linearGradient id="litArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#ff4a1c" stop-opacity="0.2"/>
                <stop offset="100%" stop-color="#ff4a1c" stop-opacity="0.01"/>
              </linearGradient>
            </defs>
            <line x1="24" y1="72" x2="466" y2="72" stroke="#ececec" stroke-width="1"/>
            <polygon points="${area}" fill="url(#litArea)"/>
            <polyline points="${pts}" fill="none" stroke="#ff4a1c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            ${topic.bars.map((b, i) => `
              <circle cx="${coords[i].x}" cy="${coords[i].y}" r="4" fill="#fff" stroke="#ff4a1c" stroke-width="2.2"/>
              <text x="${coords[i].x}" y="${coords[i].y - 7}" text-anchor="middle" class="lit-val">${b.val}</text>
              <text x="${coords[i].x}" y="85" text-anchor="middle" class="lit-lbl">${b.label}</text>
            `).join('')}
          </svg>
        `;
      })()
    : `
      <div class="lit-bars" role="img" aria-label="${topic.chartTitle}">
        ${topic.bars.map((b, i) => `
          <div class="lit-bar-col">
            <span class="lit-bar-val">${b.val}</span>
            <div class="lit-bar-track">
              <div class="lit-bar-fill ${i === 0 ? 'top' : ''}" style="height:${b.h}%"></div>
            </div>
            <span class="lit-bar-lbl">${b.label}</span>
          </div>
        `).join('')}
      </div>
    `;

  return `
    <span class="lit-tag">${topic.tag}</span>
    <h3>${topic.title}</h3>
    <p class="lit-intro">${topic.intro}</p>

    <div class="lit-metric">
      <div>
        <strong>${topic.metricName}</strong>
        <span>${topic.metricSub}</span>
      </div>
      <div class="lit-status">
        <span><i class="lit-dot"></i>${topic.status}</span>
        <small>${topic.statusSub}</small>
      </div>
      <div class="lit-range" aria-hidden="true">
        <div class="lit-track">
          <span class="lit-fill" style="width:${topic.markerPct}%"></span>
          <span class="lit-pin" style="left:${topic.markerPct}%"></span>
        </div>
        <div class="lit-scale"><span>AI assist</span><span>MD verify</span></div>
      </div>
    </div>

    <div class="lit-steps">
      <h4>${topic.listTitle}</h4>
      <ol>${topic.steps.map(step => `<li>${step}</li>`).join('')}</ol>
    </div>

    <div class="lit-note">
      <div class="lit-note-ic">R&amp;D</div>
      <div>
        <strong>${topic.calloutTitle}</strong>
        <span>${topic.calloutBody}</span>
      </div>
    </div>

    <div class="lit-chart-card">
      <div class="lit-chart-top">
        <strong>${topic.chartTitle}</strong>
        <span class="lit-pill"><i class="lit-dot"></i>${topic.chartBadge}</span>
      </div>
      ${chartBody}
    </div>
  `;
}

const QUIZ_QUESTIONS = [
  {
    prompt: 'Which tool flags urgent stroke and aneurysm findings on medical scans?',
    answer: 'Aidoc',
    options: ['Aidoc', 'Abridge', 'Eko SENSORA', 'LumineticsCore'],
    explanation: 'Aidoc analyzes medical scans and alerts care teams to urgent findings.'
  },
  {
    prompt: 'Which tool checks chest X-rays and mammograms for early cancer signs?',
    answer: 'Lunit',
    options: ['Lunit', 'Gleamer', 'Ibex', 'Abridge'],
    explanation: 'Lunit analyzes medical images, including chest X-rays and mammograms.'
  },
  {
    prompt: 'Which tool can help spot fractures on X-rays and draft scan reports?',
    answer: 'Gleamer',
    options: ['Gleamer', 'Heartflow', 'Aidoc', 'EchoGo'],
    explanation: 'Gleamer makes imaging tools for fracture detection, measurements, and draft reports.'
  },
  {
    prompt: 'Which system analyzes heart sounds and ECG signals from a digital stethoscope?',
    answer: 'Eko SENSORA',
    options: ['Eko SENSORA', 'Heartflow', 'LumineticsCore', 'Ibex'],
    explanation: 'Eko SENSORA analyzes heart sounds and ECG signals to support clinical assessment.'
  },
  {
    prompt: 'Which tool creates a 3D model of coronary arteries from a CT scan?',
    answer: 'Heartflow',
    options: ['Heartflow', 'EchoGo', 'Aidoc', 'Eko SENSORA'],
    explanation: 'Heartflow builds a 3D coronary artery model to help assess blood flow.'
  },
  {
    prompt: 'Which system reviews heart ultrasound images for signs of heart failure?',
    answer: 'EchoGo',
    options: ['EchoGo', 'Heartflow', 'Lunit', 'Abridge'],
    explanation: 'Ultromics EchoGo analyzes echocardiograms for conditions such as HFpEF.'
  },
  {
    prompt: 'Which tool screens retinal images for diabetic eye disease?',
    answer: 'LumineticsCore',
    options: ['LumineticsCore', 'DERM', 'Ibex', 'Aidoc'],
    explanation: 'LumineticsCore analyzes retinal images to screen eligible adults with diabetes.'
  },
  {
    prompt: 'Which tool analyzes close-up photos of skin spots for specialist review?',
    answer: 'DERM',
    options: ['DERM', 'LumineticsCore', 'Lunit', 'Gleamer'],
    explanation: 'Skin Analytics DERM assesses skin lesions and helps prioritize dermatology care.'
  },
  {
    prompt: 'Which tool helps pathologists review digital biopsy slides?',
    answer: 'Ibex',
    options: ['Ibex', 'Lunit', 'Abridge', 'Heartflow'],
    explanation: 'Ibex analyzes digital pathology slides to help specialists review tissue samples.'
  },
  {
    prompt: 'Which tool turns doctor-patient conversations into organized clinical notes?',
    answer: 'Abridge',
    options: ['Abridge', 'Aidoc', 'Eko SENSORA', 'EchoGo'],
    explanation: 'Abridge uses speech and language technology to draft structured clinical notes.'
  }
];

const views = {
  home: `<div class="overview-video">
    <iframe
      src="https://www.youtube.com/embed/TfkHrvct1hg"
      loading="lazy"
      title="Lesson: 4 Ways Artificial Intelligence is Transforming Healthcare"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen>
    </iframe>
  </div>`,

  infographic: `<div class="infographic-board">
    <div class="infographic-top">
      <div>
        <h3>How AI is applied in healthcare</h3>
        <p>Scroll through the infographic to explore real-world examples.</p>
      </div>
      <a class="infographic-open" href="assets/images/EFM91-How-AI-Applied-to-Healthcare-infogrfx-2_page-0001-1-1.jpg" target="_blank" rel="noopener noreferrer">Open full size <span aria-hidden="true">↗</span></a>
    </div>
    <figure class="infographic-frame" tabindex="0" aria-label="Scrollable healthcare AI infographic">
      <img src="assets/images/EFM91-How-AI-Applied-to-Healthcare-infogrfx-2_page-0001-1-1.jpg" alt="Infographic about five types of AI used in healthcare: computer vision, deep learning, generative AI, machine learning, and natural language processing." loading="lazy" decoding="async">
    </figure>
  </div>`,

  guides: `<article class="lit-main chat-host" id="litMain" aria-label="LAMBING AI first-aid chat"></article>`,

  quiz: '<div class="quiz-board" id="toolQuiz"></div>',

  desk: `<div class="desk-board" aria-labelledby="deskTitle">
    <h2 class="desk-title" id="deskTitle">Project &amp; R&amp;D desk</h2>
    <p class="desk-intro">Questions about our research? Use the form below to share feedback or ask about our review of 10 clinical AI tools. This demo form isn't connected to email yet.</p>
    <div class="desk-content">
      <ul class="desk-info">
        <li><span>Course &amp; Track</span><strong>CC 100 · Category 9: AI-Powered Healthcare Systems</strong></li>
        <li><span>Developers</span><strong>1st-Year BS Computer Science · BatStateU – Alangilan</strong></li>
        <li><span>Research Scope</span><strong>10 Verified Clinical AI Platforms · Official Documentation</strong></li>
      </ul>
      <form class="desk-contact" id="deskInquiry">
        <label for="deskName">Full name</label>
        <input id="deskName" name="name" autocomplete="name" required>
        <label for="deskEmail">Email address</label>
        <input id="deskEmail" name="email" type="email" placeholder="26-00001@g.batstate-u.edu.ph" autocomplete="email" required>
        <label for="deskQuestion">Question about our medical AI research</label>
        <textarea id="deskQuestion" name="question" rows="3" required></textarea>
        <button class="desk-send" type="submit">Send feedback</button>
        <output aria-live="polite"></output>
      </form>
    </div>
  </div>`
};

const tabs = [
  ['guides', 'First Aid Chat', 'M4 4h16v12H7l-3 3z'],
  ['infographic', 'Infographics', 'M4 3h16v18H4zM8 7h8M8 11h8M8 15h5'],
  ['home', 'Lesson', 'M5 4h14v16H5zM10 8l5 4-5 4z'],
  ['quiz', 'Quiz', 'M5 4h14v16H5zM8 8h2m4 0h2M8 12h2m4 0h2M8 16h2m4 0h2'],
  ['desk', 'R&D Desk', 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5']
];

const panel = document.getElementById('panel');
const bar = document.querySelector('.pills');

bar.innerHTML = tabs
  .map(([k, n, d]) => `<button role="tab" data-t="${k}" aria-selected="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="${k === 'desk' || k === 'infographic' || k === 'quiz' || k === 'home' ? 'none' : 'currentColor'}" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>${n}</button>`)
  .join('');

const pills = [...bar.children];

let quizState = null;

function shuffleQuizItems(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function renderQuiz() {
  const board = document.getElementById('toolQuiz');
  if (!board) return;

  if (!quizState) {
    board.innerHTML = `
      <header class="quiz-header">
        <div>
          <span class="quiz-eyebrow">LAMBING KNOWLEDGE GAME</span>
          <h3>AI Tool Challenge</h3>
        </div>
        <span class="quiz-tool-count">10 clinical tools</span>
      </header>
      <section class="quiz-intro">
        <h4>How well do you know healthcare AI?</h4>
        <p>Match real clinical AI tools to what they do. Each quick round has 5 questions from our 10-tool collection.</p>
        <button type="button" class="quiz-primary" data-quiz-action="start">Start the quiz</button>
      </section>
    `;
    return;
  }

  const total = quizState.questions.length;
  if (quizState.index >= total) {
    const correctCount = quizState.score / 100;
    board.innerHTML = `
      <header class="quiz-header">
        <div>
          <span class="quiz-eyebrow">ROUND COMPLETE</span>
          <h3>Your results</h3>
        </div>
        <span class="quiz-score"><strong>${quizState.score}</strong><small>points</small></span>
      </header>
      <section class="quiz-intro quiz-results">
        <span class="quiz-result-mark" aria-hidden="true">${correctCount === total ? '★' : '✓'}</span>
        <h4>${correctCount === total ? 'Perfect round!' : 'Nice work!'}</h4>
        <p>You got <strong>${correctCount} of ${total}</strong> questions right. Keep exploring how these tools support care teams.</p>
        <button type="button" class="quiz-primary" data-quiz-action="restart">Play again</button>
      </section>
    `;
    return;
  }

  const question = quizState.questions[quizState.index];
  const progress = ((quizState.index + 1) / total) * 100;
  const isCorrect = quizState.answered && question.options[quizState.selected] === question.answer;
  const choices = question.options.map((option, index) => {
    const correctChoice = option === question.answer;
    let resultClass = '';
    if (quizState.answered && correctChoice) resultClass = ' is-correct';
    else if (quizState.answered && index === quizState.selected) resultClass = ' is-wrong';

    return `<button type="button" class="quiz-answer${resultClass}" data-quiz-choice="${index}" aria-pressed="${quizState.selected === index}" ${quizState.answered ? 'disabled' : ''}>
      <span class="quiz-answer-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
      <span>${option}</span>
    </button>`;
  }).join('');

  board.innerHTML = `
    <header class="quiz-header">
      <div>
        <span class="quiz-eyebrow">AI TOOL CHALLENGE</span>
        <h3>Question ${quizState.index + 1} <span>of ${total}</span></h3>
      </div>
      <span class="quiz-score"><strong>${quizState.score}</strong><small>points</small></span>
    </header>
    <div class="quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${quizState.index + 1}">
      <span style="width:${progress}%"></span>
    </div>
    <section class="quiz-question-area">
      <h4 class="quiz-question">${question.prompt}</h4>
      <div class="quiz-answers">${choices}</div>
      ${quizState.answered ? `
        <div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}" role="status" aria-live="polite">
          <strong>${isCorrect ? 'Correct!' : `Not quite - the answer is ${question.answer}.`}</strong>
          <span>${question.explanation}</span>
        </div>
        <button type="button" class="quiz-next" data-quiz-action="next">${quizState.index + 1 === total ? 'See results' : 'Next question'} <span aria-hidden="true">→</span></button>
      ` : '<p class="quiz-hint">Choose the best answer to earn 100 points.</p>'}
    </section>
  `;
}

function startQuiz() {
  const questions = shuffleQuizItems(QUIZ_QUESTIONS).slice(0, 5).map(question => ({
    ...question,
    options: shuffleQuizItems(question.options)
  }));
  quizState = { questions, index: 0, score: 0, selected: null, answered: false };
  renderQuiz();
}

panel.addEventListener('click', event => {
  const button = event.target.closest('[data-quiz-action], [data-quiz-choice]');
  if (!button) return;

  if (button.dataset.quizAction === 'start' || button.dataset.quizAction === 'restart') {
    startQuiz();
    return;
  }

  if (!quizState) return;

  if (button.dataset.quizAction === 'next') {
    quizState.index += 1;
    quizState.selected = null;
    quizState.answered = false;
    renderQuiz();
    return;
  }

  if (button.hasAttribute('data-quiz-choice') && !quizState.answered) {
    const choiceIndex = Number(button.dataset.quizChoice);
    const question = quizState.questions[quizState.index];
    if (!Number.isInteger(choiceIndex) || !question?.options[choiceIndex]) return;

    quizState.selected = choiceIndex;
    quizState.answered = true;
    if (question.options[choiceIndex] === question.answer) quizState.score += 100;
    renderQuiz();
  }
});

function showView(k) {
  window.LAMBING_CHAT_UI?.unmount();
  panel.innerHTML = views[k];
  panel.style.animation = 'none';
  void panel.offsetWidth;
  panel.style.animation = '';
  pills.forEach(b => b.setAttribute('aria-selected', b.dataset.t === k));
  if (k === 'guides') {
    const chatHost = document.getElementById('litMain');
    if (chatHost) window.LAMBING_CHAT_UI?.mountInline(chatHost);
  }
  if (k === 'quiz') renderQuiz();
}

let idx = 0;
let auto = !still;
let seen = false;

pills.forEach((b, i) => {
  b.addEventListener('click', () => {
    auto = false;
    idx = i;
    showView(b.dataset.t);
  });
});

showView(tabs[0][0]);

// Compact Advantages & Limitations Stage
const ADV_ITEMS = [
  {
    img: 'assets/images/adv-urgent-photo.jpg',
    source: 'https://i.pinimg.com/736x/fa/6a/63/fa6a6383b56b8de7c374b3b665b88eff.jpg',
    alt: 'A tablet, stethoscope, and blood pressure equipment on a medical workstation',
    title: 'Urgent cases are found sooner',
    desc: 'AI checks scans for emergencies like stroke, brain aneurysms, and fractures and alerts care teams right away so critical patients are seen first.',
    tools: 'Aidoc, Gleamer'
  },
  {
    img: 'assets/images/adv-early-photo.jpg',
    source: 'https://i.pinimg.com/736x/85/e8/9e/85e89efd72257b2792e8ba4645401220.jpg',
    alt: 'Surgeons working together during an operation',
    title: 'Disease signs are caught earlier',
    desc: 'AI helps spot early signs of cancer and heart failure across chest X-rays, mammograms, heart ultrasounds, and biopsy slides.',
    tools: 'Lunit, Ultromics EchoGo, Ibex'
  },
  {
    img: 'assets/images/adv-paperwork-photo.jpg',
    source: 'https://i.pinimg.com/736x/52/8a/a1/528aa12a3a61739b5695aeb1afdd140d.jpg',
    alt: 'A laptop displaying a lung diagram beside handwritten medical study notes',
    title: 'Less paperwork, more listening',
    desc: 'Speech recognition and language models turn doctor-patient conversations into organized medical notes so doctors can focus on the patient instead of the screen.',
    tools: 'Abridge'
  },
  {
    img: 'assets/images/adv-wait-photo.jpg',
    source: 'https://i.pinimg.com/736x/a2/a5/68/a2a56873b14f582ac3e8caaa726ddb0d.jpg',
    alt: "Nurses examining a patient's hand",
    title: 'Shorter waits for specialist checks',
    desc: 'Point-of-care screening tools evaluate diabetic eye scans and suspicious skin spots during routine visits to prioritize urgent specialist referrals.',
    tools: 'Digital Diagnostics LumineticsCore, Skin Analytics DERM'
  },
  {
    img: 'assets/images/adv-checkup-photo.jpg',
    source: 'https://i.pinimg.com/736x/71/44/de/7144deb0acd5ba5266aaecadb87e052b.jpg',
    alt: 'A group of masked medical staff posing together in an operating room',
    title: 'Routine check-ups tell more',
    desc: 'Digital stethoscopes and 3D coronary models uncover irregular heart rhythms, murmurs, and artery blockages from routine exams and existing CT scans.',
    tools: 'Eko SENSORA, Heartflow'
  }
];

document.addEventListener('click', e => {
  const tab = e.target.closest('.adv-tab');
  const viewer = document.getElementById('advViewer');
  if (!tab || !viewer) return;

  document.querySelectorAll('.adv-tab').forEach(t => {
    t.classList.remove('on');
    t.setAttribute('aria-selected', 'false');
  });
  tab.classList.add('on');
  tab.setAttribute('aria-selected', 'true');

  const tabIdx = Number(tab.dataset.adv);
  viewer.style.animation = 'none';
  void viewer.offsetWidth;
  viewer.style.animation = '';

  if (tabIdx === 5) {
    viewer.classList.add('is-limits');
    viewer.innerHTML = `
      <div class="adv-body">
        <span class="mono" style="display:block;margin-bottom:8px">Clinical Safety Boundaries</span>
        <h3>Shared limitations across all 10 tools</h3>
        <ul class="adv-lim-list">
          <li>AI can produce false positives or miss subtle abnormalities.</li>
          <li>A licensed doctor or specialist must always review and confirm results.</li>
          <li>Tools require compatible hospital hardware and clear image quality.</li>
          <li>Patient medical data must remain strictly private and secure.</li>
          <li>Setup, maintenance, and regional availability can be limited.</li>
        </ul>
      </div>
    `;
  } else {
    const item = ADV_ITEMS[tabIdx];
    viewer.classList.remove('is-limits');
    viewer.innerHTML = `
      <figure class="adv-photo">
        <img class="adv-pic" src="${item.img}" alt="${item.alt}" loading="lazy" decoding="async">
        <figcaption class="adv-photo-credit">
          <a href="${item.source}" target="_blank" rel="noopener noreferrer">Pinterest-hosted image · original source/photographer unknown</a>
        </figcaption>
      </figure>
      <div class="adv-body">
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
        <p class="ex">Researched tools: <a href="#ai-hub">${item.tools}</a></p>
      </div>
    `;
  }
});

new IntersectionObserver(e => {
  seen = e[0].isIntersecting;
}, { threshold: 0.5 }).observe(document.getElementById('tablet'));

setInterval(() => {
  if (auto && seen) {
    idx = (idx + 1) % tabs.length;
    showView(tabs[idx][0]);
  }
}, 4200);

const fly = document.querySelector('.fly');
const processEl = document.getElementById('process');
const curve = document.getElementById('curve');
if (still && fly) {
  fly.style.setProperty('--p', '1');
}

// Smooth anchor navigation (delegated so dynamic tablet/advantages links also scroll smoothly)
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.dataset.sys !== undefined) return;
  const href = a.getAttribute('href');
  if (!href || href === '#') return;

  if (href === '#home') {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    return;
  }

  if (href === '#about' && heroStage && !still) {
    e.preventDefault();
    const targetY = heroStage.offsetTop + heroStage.offsetHeight - innerHeight;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    return;
  }

  if (href === '#ai-hub' && fly) {
    e.preventDefault();
    const travel = Math.max(0, fly.offsetHeight - innerHeight);
    const targetY = still ? fly.offsetTop : fly.offsetTop + travel * 0.45;
    window.scrollTo({ top: targetY, behavior: still ? 'auto' : 'smooth' });
    return;
  }

  const target = document.querySelector(href);
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
});

// Scroll-driven Hero Overlay -> Warp Tunnel -> Initiative Ring Renderer
const rg = document.getElementById('rg');
const clamp01 = v => Math.min(1, Math.max(0, v));
const smoothstep = v => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

let cw = 0;
let ch = 0;
let dpr = 1;
let dirty = true;
let frameScheduled = false;
let warpP = 0;
let flyP = 0;
let flyOut = 0;
let flyFade = 0;
let flyTitle = 1;
let processOp = 0;

function scheduleFrame() {
  if (!still && !frameScheduled) {
    frameScheduled = true;
    requestAnimationFrame(frame);
  }
}

function resizeRingCanvas() {
  if (!ringCanvas || !rCtx) return;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  cw = ringCanvas.clientWidth;
  ch = ringCanvas.clientHeight;
  ringCanvas.width = Math.round(cw * dpr);
  ringCanvas.height = Math.round(ch * dpr);
  dirty = true;
}

resizeRingCanvas();
addEventListener('load', () => { resizeRingCanvas(); scheduleFrame(); }, { passive: true });
addEventListener('resize', () => { resizeRingCanvas(); scheduleFrame(); }, { passive: true });
addEventListener('scroll', () => { dirty = true; scheduleFrame(); }, { passive: true });

function renderRingSequence(p, scrollP) {
  if (!rCtx || !cw || !ch) return;

  const heroZoom = smoothstep(p / 0.38);
  const copyFade = 1 - smoothstep(p / 0.22);
  const veilAlpha = smoothstep((p - 0.16) / 0.22);
  const edgeGlow = smoothstep(scrollP / 0.04) * (1 - smoothstep((scrollP - 0.94) / 0.06));

  if (heroEl) {
    // Gentle zoom (was 0.22): a big scale pushed the dome's white corners out of frame
    heroEl.style.transform = heroZoom > 0.001 ? `scale(${(1 + heroZoom * 0.07).toFixed(4)})` : 'none';
    heroEl.style.opacity = (1 - veilAlpha).toFixed(3);
    const depthProgress = clamp01(scrollP / HERO_SHOWCASE_END);
    heroEl.style.setProperty('--hero-depth-y', `${(-depthProgress * 32).toFixed(1)}px`);
  }
  if (heroSticky) {
    heroSticky.style.setProperty('--edge-glow', (edgeGlow * 0.9).toFixed(3));
  }
  if (heroParticles) {
    const depthProgress = clamp01(scrollP / HERO_SHOWCASE_END);
    heroParticles.style.setProperty('--particle-opacity', (0.32 - depthProgress * 0.1).toFixed(3));
  }
  if (heroCopy) {
    heroCopy.style.opacity = copyFade.toFixed(3);
    heroCopy.style.transform = heroZoom > 0.001 ? `translate3d(0, ${(-heroZoom * 28).toFixed(1)}px, 0)` : 'none';
  }
  if (blackVeil) {
    blackVeil.style.opacity = veilAlpha.toFixed(3);
  }

  // The blended canvas only exists while the tunnel plays; at rest it is hidden so it can't glitch over the hero
  ringCanvas.style.visibility = p <= 0.002 ? 'hidden' : 'visible';

  if (p <= 0.002) {
    ring.style.opacity = '0';
    ringCenter.style.opacity = '0';
    return;
  }

  rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rCtx.clearRect(0, 0, cw, ch);

  const cx = cw * 0.5;
  const cy = ch * 0.5;
  const maxR = Math.hypot(cx, cy) * 1.15;
  const ringRadius = (Math.min(560, cw * 0.88) / 400) * 150;

  const bokehAlpha = smoothstep(p / 0.1) * (1 - smoothstep((p - 0.26) / 0.18));
  if (bokehAlpha > 0.01) {
    for (let i = 0; i < BOKEH_ORBS.length; i++) {
      const b = BOKEH_ORBS[i];
      const t = (b.offset + p * 1.6) % 1;
      const dist = 28 + t * maxR * 0.9;
      const sz = b.size * (0.45 + t * 1.15);
      rCtx.globalAlpha = bokehAlpha * Math.sin(t * Math.PI) * 0.65;
      rCtx.drawImage(
        BOKEH_SPRITES[b.colorIdx],
        cx + b.cos * dist - sz * 0.5,
        cy + b.sin * dist - sz * 0.5,
        sz,
        sz
      );
    }
  }

  const streakAlpha = smoothstep((p - 0.05) / 0.18) * (1 - smoothstep((p - 0.62) / 0.22));
  const innerClear = smoothstep((p - 0.44) / 0.36);
  const innerHoleR = 14 + innerClear * (ringRadius * 1.7);

  if (streakAlpha > 0.005) {
    rCtx.lineCap = 'round';
    const travel = p * 2.4;

    for (let c = 0; c < streakCols.length; c++) {
      const group = STREAKS_BY_COLOR[c];
      rCtx.strokeStyle = streakCols[c];

      rCtx.globalAlpha = streakAlpha * 0.2 * (1 - innerClear * 0.7);
      rCtx.lineWidth = 11;
      rCtx.beginPath();
      for (let i = 0; i < group.length; i++) {
        const s = group[i];
        const prog = (s.offset + travel * s.speed) % 1;
        const rStart = Math.max(innerHoleR, 16 + prog * maxR * 0.72);
        if (rStart >= maxR) continue;
        const rEnd = rStart + maxR * 0.38 * s.lenScale * (0.35 + prog * 1.1);
        rCtx.moveTo(cx + s.cos * rStart, cy + s.sin * rStart);
        rCtx.lineTo(cx + s.cos * rEnd, cy + s.sin * rEnd);
      }
      rCtx.stroke();

      rCtx.globalAlpha = streakAlpha * 0.88;
      rCtx.lineWidth = 3.4;
      rCtx.stroke();
    }
  }
  rCtx.globalAlpha = 1;

  const ringReveal = smoothstep((p - 0.66) / 0.22);
  const textReveal = smoothstep((p - 0.75) / 0.2);
  ring.style.opacity = ringReveal.toFixed(3);
  ring.style.transform = `scale(${(0.86 + 0.14 * ringReveal).toFixed(4)})`;
  ringCenter.style.opacity = textReveal.toFixed(3);
  ringCenter.style.transform = `scale(${(0.92 + 0.08 * textReveal).toFixed(4)})`;
}

function getHeroGoal() {
  if (!heroStage) return 0;
  const r = heroStage.getBoundingClientRect();
  return clamp01(-r.top / Math.max(1, r.height - innerHeight));
}

function frame() {
  frameScheduled = false;
  if (!still && dirty) {
    const goal = getHeroGoal();
    const sequenceGoal = clamp01((goal - HERO_SPIN_HOLD) / (1 - HERO_SPIN_HOLD));
    let goalFly = 0;
    let goalOut = 0;
    let goalFade = 0;
    let goalTitle = 1;
    let goalProc = 0;
    if (fly) {
      const box = fly.getBoundingClientRect();
      const rawFly = clamp01(-box.top / Math.max(1, box.height - innerHeight));
      goalFly = clamp01(rawFly / 0.32);
      goalOut = smoothstep((rawFly - 0.54) / 0.2);
      goalFade = smoothstep((rawFly - 0.58) / 0.16);
      goalTitle = 1 - smoothstep((rawFly - 0.52) / 0.14);
      goalProc = smoothstep((rawFly - 0.76) / 0.18);
    }

    warpP = sequenceGoal;
    flyP = goalFly;
    flyOut = goalOut;
    flyFade = goalFade;
    flyTitle = goalTitle;
    processOp = goalProc;

    if (rg) rg.setAttribute('transform', `rotate(${scrollY * 0.12})`);
    renderRingSequence(warpP, goal);

    if (fly) {
      fly.style.setProperty('--p', flyP.toFixed(4));
      fly.style.setProperty('--out', flyOut.toFixed(4));
      fly.style.setProperty('--fade', flyFade.toFixed(4));
      fly.style.setProperty('--title-opacity', flyTitle.toFixed(4));
      if (processEl) {
        processEl.style.setProperty('--process-op', processOp.toFixed(4));
        processEl.classList.toggle('is-active', processOp > 0.35);
      }
      if (curve && processOp >= 0.3 && !curve.classList.contains('on')) {
        curve.classList.add('on');
      }
    }

    dirty = false;
  }
  if (dirty) scheduleFrame();
}

scheduleFrame();

// Responsible AI Curve Length Setup
if (curve) {
  curve.style.setProperty('--len', curve.getTotalLength());
  if (!fly || still) {
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        curve.classList.add('on');
        obs.disconnect();
      }
    }, { threshold: 0.25 }).observe(curve);
  }
}

// Tablet Cursor Tilt & Glare
const tb = document.getElementById('tablet');
const sc = tb.closest('.show');
let tx = 0, ty = 0, cx = 0, cy = 0, tg = 0, cg = 0, run = false;

function follow() {
  cx += (tx - cx) * 0.08;
  cy += (ty - cy) * 0.08;
  cg += (tg - cg) * 0.1;

  tb.style.transform = `perspective(1200px) rotateY(${cx * 14}deg) rotateX(${-cy * 10}deg) translate3d(${cx * 14}px,${cy * 10}px,0)`;
  tb.style.setProperty('--sx', `${50 + cx * 70}%`);
  tb.style.setProperty('--gx', `${50 + cx * 90}%`);
  tb.style.setProperty('--gy', `${50 + cy * 90}%`);
  tb.style.setProperty('--glare', (0.04 + cg * 0.16).toFixed(3));
  sc.style.setProperty('--bx', cx);
  sc.style.setProperty('--by', cy);

  if (Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tg - cg) > 0.001) {
    requestAnimationFrame(follow);
  } else {
    run = false;
  }
}

function kick() {
  if (!run) {
    run = true;
    requestAnimationFrame(follow);
  }
}

if (!still) {
  sc.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = sc.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
    tg = 1;
    kick();
  });
  sc.addEventListener('pointerleave', () => {
    tx = 0;
    ty = 0;
    tg = 0;
    kick();
  });
}

// How Clinical AI Works Stepper Cards
const steps = {
  1: `
    <div>
      <div class="hw-top">
        <span class="hw-kicker">Step 01 · Clinical Input</span>
        <span class="hw-cue">Tap or click to inspect ↗</span>
      </div>
      <h4 class="hw-h">Hospital devices capture raw medical data</h4>
    </div>
    <div class="hw-detail s1-rows">
      <div class="s1-row"><i style="background:#ff4a1c"></i><span>CT Scans, X-Rays &amp; Mammograms</span><em>Aidoc · Lunit · Gleamer · Heartflow</em></div>
      <div class="s1-row"><i style="background:#2fe0b0"></i><span>Stethoscope Audio &amp; Heart Ultrasounds</span><em>Eko SENSORA · Ultromics EchoGo</em></div>
      <div class="s1-row"><i style="background:#ffd08a"></i><span>Retina, Skin &amp; Biopsy Images</span><em>LumineticsCore · DERM · Ibex</em></div>
      <div class="s1-row"><i style="background:#a78bfa"></i><span>Doctor–Patient Consultation Speech</span><em>Abridge</em></div>
    </div>
  `,
  2: `
    <div>
      <div class="hw-top">
        <span class="hw-kicker">Step 02 · AI Pattern Scan</span>
        <span class="hw-cue">Tap or click to inspect ↗</span>
      </div>
      <h4 class="hw-h">10 specialized systems highlight key findings</h4>
    </div>
    <div class="hw-detail s2-bars">
      <div class="s2-bar"><span>Medical Imaging</span><div class="s2-track"><span style="width:90%;background:#ff4a1c"></span></div><b>3 tools</b></div>
      <div class="s2-bar"><span>Heart &amp; Vitals</span><div class="s2-track"><span style="width:90%;background:#2fe0b0"></span></div><b>3 tools</b></div>
      <div class="s2-bar"><span>Early Screening</span><div class="s2-track"><span style="width:90%;background:#f59e0b"></span></div><b>3 tools</b></div>
      <div class="s2-bar"><span>Clinical Notes</span><div class="s2-track"><span style="width:35%;background:#8b5cf6"></span></div><b>1 tool</b></div>
    </div>
  `,
  3: `
    <div>
      <div class="hw-top">
        <span class="hw-kicker">Step 03 · Mandatory MD Gate</span>
        <span class="hw-cue">Tap or click to inspect ↗</span>
      </div>
      <h4 class="hw-h">A licensed doctor verifies every AI alert</h4>
    </div>
    <div class="hw-detail s3-gate">
      <div class="s3-box">
        <small>AI Output (Assistive)</small>
        <p>Flags possible strokes, fractures, lesions, or draft notes—can still make mistakes.</p>
      </div>
      <span class="s3-arrow">→</span>
      <div class="s3-box md">
        <small>Physician Decision (Final)</small>
        <p>Doctor checks scans, symptoms &amp; lab tests before confirming any diagnosis.</p>
      </div>
    </div>
  `,
  4: `
    <div>
      <div class="hw-top">
        <span class="hw-kicker">Step 04 · Patient Outcome</span>
        <span class="hw-cue">Tap or click to inspect ↗</span>
      </div>
      <h4 class="hw-h">Faster triage &amp; more time with patients</h4>
    </div>
    <div class="hw-detail s4-kpis">
      <div class="s4-kpi"><b>Earlier</b><span>Emergency stroke &amp; fracture alerts reach care teams faster.</span></div>
      <div class="s4-kpi"><b>Focused</b><span>Automated visit notes reduce typing so doctors listen more.</span></div>
      <div class="s4-kpi"><b>100%</b><span>Human-led care across all 10 researched clinical AI systems.</span></div>
    </div>
  `
};

document.querySelectorAll('.scr').forEach(el => {
  el.innerHTML = steps[el.dataset.s];
  el.addEventListener('click', () => el.classList.toggle('open'));
});

const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('on');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.35 });

document.querySelectorAll('.vl, .scr').forEach(el => io.observe(el));

document.addEventListener('submit', e => {
  if (e.target.id === 'deskInquiry') {
    e.preventDefault();
    const out = e.target.querySelector('output');
    if (out) out.textContent = "This demo form isn't connected to email; your message was not sent.";
    return;
  }

});

// Auto-hide top navigation bar on scroll down, reveal on scroll up
const topNav = document.querySelector('nav');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  if (!topNav) return;
  const currentScrollY = window.scrollY;
  const heroEnd = heroStage ? heroStage.offsetTop + heroStage.offsetHeight - innerHeight : -1;

  if (heroStage && currentScrollY <= heroEnd) {
    topNav.classList.remove('nav-hidden');
  } else if (currentScrollY > lastScrollY && currentScrollY > 90) {
    topNav.classList.add('nav-hidden');
  } else {
    topNav.classList.remove('nav-hidden');
  }

  lastScrollY = Math.max(0, currentScrollY);
}, { passive: true });

// ===== Hero 3-phone showcase =====
// 1) stack thin copies of the frame for real thickness, 2) scale the screen UI to the phone size,
// 3) draw the Abridge waveform, 4) let Enter/Space open the same R&D modal a click opens.
(function initHeroPhones() {
  const phones = document.querySelectorAll('.hp');
  if (!phones.length) return;

  const SHADE = [[0, 0], [0.1, 0.03], [0.28, 0.16], [0.6, 0.3], [0.85, 0.24], [1, 0.06]];
  const shadeAt = t => {
    for (let k = 1; k < SHADE.length; k++) {
      if (t <= SHADE[k][0]) {
        const [t0, v0] = SHADE[k - 1];
        const [t1, v1] = SHADE[k];
        return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
      }
    }
    return SHADE[SHADE.length - 1][1];
  };

  phones.forEach(p => {
    const shadow = document.createElement('div');
    shadow.className = 'hp-shadow';
    p.prepend(shadow);

    const floor = document.createElement('div');
    floor.className = 'hp-floor';
    p.prepend(floor);

    const frame = document.createElement('div');
    frame.className = 'hp-frame';
    p.prepend(frame);

    ['a1', 'a2', 'a3', 'p1'].forEach(k => {
      const btn = document.createElement('i');
      btn.className = `hp-btn ${k}`;
      p.prepend(btn);
    });

    p._slices = [];
    const sliceCount = 14;
    p._step = 20 / sliceCount;
    for (let i = 1; i <= sliceCount; i++) {
      const s = document.createElement('b');
      s.className = 'hp-slice';
      s.style.boxShadow = `inset 0 0 0 100vmax rgba(0, 0, 0, ${shadeAt((i - 0.5) / sliceCount).toFixed(3)})`;
      p.prepend(s);
      p._slices.push(s);
    }

    const back = document.createElement('div');
    back.className = 'hp-back';
    back.innerHTML = '<span class="hp-back-mark">LAMBING</span>';
    p.prepend(back);

    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSystemModal(Number(p.dataset.sys));
      }
    });
  });

  // --s is the phone's width divided by the 250px design width; CSS uses it for radii, UI scale and depth
  const fit = p => {
    const s = p.clientWidth / 250;
    if (!s) return;
    p._s = s;
    p.style.setProperty('--s', s.toFixed(4));
    p._slices.forEach((el, i) => { el.style.transform = `translateZ(${(-(i + 1) * 1.3 * p._step * s).toFixed(2)}px)`; });
  };
  const ro = new ResizeObserver(entries => entries.forEach(en => fit(en.target)));
  phones.forEach(p => { fit(p); ro.observe(p); });

  document.querySelectorAll('.hp-wave').forEach(wave => {
    for (let i = 0; i < 40; i++) {
      const bar = document.createElement('i');
      bar.style.height = (8 + Math.abs(Math.sin(i * 0.5)) * 38 + (i % 3) * 4) + 'px';
      wave.appendChild(bar);
    }
  });

  const stage = document.getElementById('heroPhones');
  const byId = n => document.querySelector(`#hpOrbit .hp[data-sys="${n}"]`);
  const RING_ORDER = [4, 9, 2, 5, 6, 7, 8, 1, 3, 0];
  const ringAll = RING_ORDER.map(byId).filter(Boolean);
  if (!stage || !ringAll.length) return;

  const SPIN_DEGREES = 540;
  const SIDE_ANGLE = 30;
  const EASE = 0.18;
  const FOCUS_ANGLE = 35;
  const REAR_ANGLE = 90;
  const DEPTH_BLUR = 8;
  const MAX_DIM = 0.55;
  let ring = [];
  let geo = null;
  let spin = 0;
  let goal = 0;
  let running = false;
  let heroStageTop = 0;
  let heroScrollRange = 1;

  ringAll.forEach(p => {
    const fade = document.createElement('i');
    fade.className = 'hp-fade';
    p.querySelector('.hp-screen').appendChild(fade);
  });

  function measure() {
    ring = ringAll.filter(p => p.offsetWidth > 0);
    const ref = ring.find(p => !p.classList.contains('mid'));
    if (!ref) return false;

    const n = ring.length;
    const W = ref.offsetWidth;
    const gap = parseFloat(getComputedStyle(stage).columnGap) || 0;
    const hasSides = ring.some(p => p.classList.contains('left')) && ring.some(p => p.classList.contains('right'));
    let angles;
    let firstStep;
    if (hasSides) {
      const step = (360 - 2 * SIDE_ANGLE) / (n - 2);
      angles = ring.map((p, i) => (i === 0 ? 0 : i === 1 ? SIDE_ANGLE : i === n - 1 ? 360 - SIDE_ANGLE : SIDE_ANGLE + (i - 1) * step));
      firstStep = SIDE_ANGLE;
    } else {
      angles = ring.map((_, i) => (i * 360) / n);
      firstStep = 360 / n;
    }

    const wanted = (W + gap) / Math.sin((firstStep * Math.PI) / 180);
    const half = document.documentElement.clientWidth / 2;
    const fits = (half - W * 0.2 - 8) / 0.97;
    geo = { R: Math.min(wanted, fits), angles };
    return true;
  }

  function place() {
    if (!geo) return;
    for (let i = 0; i < ring.length; i++) {
      const a = geo.angles[i] + spin;
      const rad = (a * Math.PI) / 180;
      const x = Math.sin(rad) * geo.R;
      const z = -geo.R * (1 - Math.cos(rad));
      ring[i].style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${a.toFixed(2)}deg)`;

      const fromFront = Math.abs((((a + 180) % 360) + 360) % 360 - 180);
      const t = clamp01((fromFront - FOCUS_ANGLE) / (180 - FOCUS_ANGLE));
      const rear = fromFront > REAR_ANGLE;
      const blur = Math.round(DEPTH_BLUR * (ring[i]._s || 1) * t);
      const blurValue = `${blur}px`;
      if (ring[i]._blurValue !== blurValue) {
        ring[i]._blurValue = blurValue;
        ring[i].style.setProperty('--blur', blurValue);
        ring[i].classList.toggle('is-blur', blur > 0);
      }
      ring[i].classList.toggle('is-rear', rear);

      const dimValue = (MAX_DIM * t).toFixed(2);
      if (ring[i]._dimValue !== dimValue) {
        ring[i]._dimValue = dimValue;
        ring[i].style.setProperty('--dim', dimValue);
        ring[i].style.setProperty('--rear-dim', dimValue);
      }
    }
  }

  function heroProgress() {
    if (!heroStage) return 0;
    return clamp01((scrollY - heroStageTop) / heroScrollRange);
  }

  function measureHeroProgress() {
    if (!heroStage) return;
    const rect = heroStage.getBoundingClientRect();
    heroStageTop = rect.top + scrollY;
    heroScrollRange = Math.max(1, rect.height - innerHeight);
  }

  function tick() {
    goal = heroProgress() * SPIN_DEGREES;
    spin += (goal - spin) * EASE;
    if (Math.abs(goal - spin) < 0.03) spin = goal;
    place();
    if (spin !== goal) requestAnimationFrame(tick);
    else running = false;
  }

  function onScroll() {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function setup() {
    measureHeroProgress();
    if (!measure()) return;
    spin = goal = still ? 0 : heroProgress() * SPIN_DEGREES;
    place();
  }

  setup();
  addEventListener('load', setup, { passive: true });
  new ResizeObserver(() => {
    measureHeroProgress();
    if (measure()) place();
  }).observe(stage);
  if (!still) addEventListener('scroll', onScroll, { passive: true });
})();