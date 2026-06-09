/* ============================================================
   EcoLens — script.js
   Real-time garbage classification using TensorFlow.js + MobileNet
   ============================================================ */

// ──────────────────────────────────────────────
// 1. GARBAGE CATEGORY MAPPING
//    Maps MobileNet ImageNet class names (keywords) → garbage categories.
//    Easily extensible: just add keywords to the relevant array.
// ──────────────────────────────────────────────

const CATEGORY_MAP = {
  plastic: {
    icon: '🧴',
    color: '#3B82F6',
    keywords: [
      'water bottle', 'plastic bag', 'bottlecap', 'bucket', 'pail',
      'diaper', 'nappy', 'rubber eraser', 'nipple', 'syringe',
      'pill bottle', 'Band Aid', 'ballpoint', 'pen', 'lighter',
      'crate', 'hair spray', 'sunscreen', 'lotion', 'spray can',
      'pop bottle', 'soda bottle', 'jug', 'pitcher', 'measuring cup',
      'strainer', 'colander', 'tupperware', 'container', 'jerry can',
    ],
  },
  paper: {
    icon: '📄',
    color: '#F59E0B',
    keywords: [
      'envelope', 'packet', 'carton', 'newspaper', 'book jacket',
      'comic book', 'menu', 'paper towel', 'toilet tissue', 'tissue',
      'cardboard', 'binder', 'notebook', 'notepad', 'letter',
      'crossword puzzle', 'jigsaw puzzle', 'wrapping', 'confectionery',
      'shopping bag', 'grocery bag', 'paper bag', 'box', 'packaging',
      'mail', 'postcard', 'poster',
    ],
  },
  glass: {
    icon: '🫙',
    color: '#8B5CF6',
    keywords: [
      'wine bottle', 'beer bottle', 'beer glass', 'goblet', 'red wine',
      'cocktail shaker', 'whiskey jug', 'pop bottle', 'vase',
      'perfume', 'bottle', 'glass', 'jar', 'mason jar', 'drinking glass',
      'wine glass', 'champagne', 'decanter', 'carafe', 'flask',
      'windowpane', 'window', 'mirror', 'lens', 'magnifying glass',
      'hourglass', 'snow globe', 'crystal',
    ],
  },
  metal: {
    icon: '🥫',
    color: '#6B7280',
    keywords: [
      'can opener', 'tin can', 'pop can', 'soda can', 'aluminum',
      'safety pin', 'nail', 'screw', 'bolt', 'chain', 'padlock',
      'combination lock', 'key', 'hook', 'corkscrew', 'thimble',
      'beer can', 'metal', 'steel', 'iron', 'wrench', 'hammer',
      'screwdriver', 'plunger', 'spatula', 'pan', 'frying pan',
      'wok', 'pot', 'caldron', 'dutch oven', 'soup bowl',
      'ladle', 'strainer', 'cleaver', 'knife', 'cutlery',
      'fork', 'spoon', 'can', 'foil', 'coin',
    ],
  },
  organic: {
    icon: '🍌',
    color: '#10B981',
    keywords: [
      'banana', 'apple', 'orange', 'lemon', 'fig', 'pineapple',
      'strawberry', 'corn', 'broccoli', 'cauliflower', 'cucumber',
      'mushroom', 'potato', 'bell pepper', 'zucchini', 'artichoke',
      'head cabbage', 'spaghetti squash', 'acorn squash', 'butternut squash',
      'meat loaf', 'pizza', 'burrito', 'cheeseburger', 'hot dog',
      'french loaf', 'bagel', 'pretzel', 'dough', 'ice cream',
      'chocolate', 'candy', 'guacamole', 'trifle', 'hay',
      'straw', 'leaf', 'tree', 'flower', 'daisy', 'rose',
      'sunflower', 'pot', 'flowerpot', 'garden', 'grass',
      'food', 'egg', 'pomegranate', 'jackfruit', 'custard apple',
      'carbonara', 'plate', 'soup', 'consomme',
    ],
  },
  ewaste: {
    icon: '💻',
    color: '#EF4444',
    keywords: [
      'laptop', 'notebook', 'desktop computer', 'computer', 'monitor',
      'screen', 'television', 'tv', 'keyboard', 'mouse', 'space bar',
      'trackpad', 'joystick', 'remote control', 'cellular telephone',
      'cell phone', 'cellphone', 'smartphone', 'telephone', 'dial telephone',
      'iPod', 'modem', 'router', 'hard disc', 'hard drive',
      'CD player', 'cassette player', 'tape player', 'speaker',
      'loudspeaker', 'microphone', 'headphone', 'earphone',
      'printer', 'scanner', 'photocopier', 'projector',
      'switch', 'power plug', 'plug', 'adapter', 'charger',
      'electric fan', 'vacuum', 'washer', 'dishwasher', 'refrigerator',
      'toaster', 'microwave', 'oven', 'hair dryer', 'iron',
      'digital clock', 'digital watch', 'calculator', 'abacus',
      'solar dish', 'battery', 'cable', 'wire', 'circuit',
      'USB', 'flash drive', 'camera', 'Polaroid', 'reflex camera',
      'web site',
    ],
  },
};

// Build a flat lookup: lowerCased keyword → category name
const KEYWORD_LOOKUP = {};
for (const [category, data] of Object.entries(CATEGORY_MAP)) {
  for (const kw of data.keywords) {
    KEYWORD_LOOKUP[kw.toLowerCase()] = category;
  }
}

/**
 * Given a MobileNet className string, determine the garbage category.
 * Uses fuzzy keyword matching (substring search) against KEYWORD_LOOKUP.
 * Returns { category, icon, color } or a default "Unknown" object.
 */
function classifyGarbage(className) {
  const lower = className.toLowerCase();

  // 1. Try exact match first
  if (KEYWORD_LOOKUP[lower]) {
    const cat = KEYWORD_LOOKUP[lower];
    return { category: cat, ...CATEGORY_MAP[cat] };
  }

  // 2. Fuzzy: check if any keyword is a substring of the className
  for (const [keyword, category] of Object.entries(KEYWORD_LOOKUP)) {
    if (lower.includes(keyword) || keyword.includes(lower)) {
      return { category, ...CATEGORY_MAP[category] };
    }
  }

  // 3. Default
  return {
    category: 'unknown',
    icon: '❓',
    color: '#9CA3AF',
    keywords: [],
  };
}

// ──────────────────────────────────────────────
// 2. DOM REFERENCES
// ──────────────────────────────────────────────

const DOM = {
  // Sections
  introSection:     document.getElementById('intro-section'),
  classifierSection: document.getElementById('classifier-section'),
  errorSection:     document.getElementById('error-section'),

  // Video
  webcam:           document.getElementById('webcam'),
  videoContainer:   document.getElementById('video-container'),
  overlay:          document.getElementById('overlay'),
  overlayCategory:  document.getElementById('overlay-category'),
  overlayConfidence: document.getElementById('overlay-confidence'),
  scanLine:         document.getElementById('scan-line'),
  loadingSpinner:   document.getElementById('loading-spinner'),

  // Results
  resultIcon:       document.getElementById('result-icon'),
  resultLabel:      document.getElementById('result-label'),
  resultRaw:        document.getElementById('result-raw'),
  confidenceFill:   document.getElementById('confidence-fill'),
  confidenceText:   document.getElementById('confidence-text'),
  categoriesGrid:   document.getElementById('categories-grid'),
  historyList:      document.getElementById('history-list'),

  // Buttons
  startBtn:         document.getElementById('start-btn'),
  stopBtn:          document.getElementById('stop-btn'),
  retryBtn:         document.getElementById('retry-btn'),
  toggleCameraBtn:  document.getElementById('toggle-camera-btn'),
  snapshotBtn:      document.getElementById('snapshot-btn'),

  // Error
  errorMessage:     document.getElementById('error-message'),

  // Background particles
  bgParticles:      document.getElementById('bgParticles'),

  // Snapshot canvas
  snapshotCanvas:   document.getElementById('snapshot-canvas'),
};

// ──────────────────────────────────────────────
// 3. STATE
// ──────────────────────────────────────────────

let model = null;            // MobileNet model reference
let stream = null;           // MediaStream from getUserMedia
let animFrameId = null;      // requestAnimationFrame ID
let isClassifying = false;   // Guard against overlapping classifications
let history = [];            // Detection history
let videoDevices = [];       // List of available video input devices
let currentDeviceIndex = 0;  // Index into videoDevices for the active camera

// Virtual / phone-as-webcam labels to deprioritize
const VIRTUAL_CAM_KEYWORDS = [
  'iriun', 'irium', 'obs', 'virtual', 'snap camera',
  'droidcam', 'epoccam', 'manycam', 'xsplit', 'newtek',
];

// ──────────────────────────────────────────────
// 4. BACKGROUND PARTICLES
// ──────────────────────────────────────────────

function createParticles() {
  const container = DOM.bgParticles;
  const count = 30;
  const leafEmojis = ['🍃', '🌿', '☘️', '🌱', '♻️'];

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.classList.add('particle');
    const size = Math.random() * 12 + 6;
    const left = Math.random() * 100;
    const duration = Math.random() * 18 + 12;
    const delay = Math.random() * 20;

    // 50% chance of emoji, 50% dot
    if (Math.random() > 0.5) {
      p.textContent = leafEmojis[Math.floor(Math.random() * leafEmojis.length)];
      p.style.fontSize = size + 'px';
    } else {
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.background = `rgba(52, 211, 153, ${Math.random() * 0.3 + 0.05})`;
    }

    p.style.left = left + '%';
    p.style.animationDuration = duration + 's';
    p.style.animationDelay = delay + 's';
    container.appendChild(p);
  }
}

// ──────────────────────────────────────────────
// 5. WEBCAM MANAGEMENT
// ──────────────────────────────────────────────

/**
 * Check if a device label looks like a virtual / phone camera.
 */
function isVirtualCamera(label) {
  const lower = label.toLowerCase();
  return VIRTUAL_CAM_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * Enumerate video devices and pick the best default (built-in laptop cam).
 * Returns the sorted device list with real cameras first.
 */
async function enumerateVideoDevices() {
  const allDevices = await navigator.mediaDevices.enumerateDevices();
  const cameras = allDevices.filter((d) => d.kind === 'videoinput');

  if (cameras.length === 0) return [];

  // Sort: real (non-virtual) cameras first, then virtual
  cameras.sort((a, b) => {
    const aVirtual = isVirtualCamera(a.label);
    const bVirtual = isVirtualCamera(b.label);
    if (aVirtual && !bVirtual) return 1;   // push virtual to end
    if (!aVirtual && bVirtual) return -1;  // keep real at front
    return 0;
  });

  console.log('📷 Available cameras:', cameras.map((d, i) =>
    `[${i}] ${d.label || 'Camera ' + i} (${d.deviceId.slice(0, 8)}…)${isVirtualCamera(d.label) ? ' [VIRTUAL]' : ''}`
  ));

  return cameras;
}

/**
 * Open a camera stream by device ID.
 */
async function openCameraByDeviceId(deviceId) {
  // Stop any existing stream first
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  const constraints = {
    video: {
      deviceId: deviceId ? { exact: deviceId } : undefined,
      width: { ideal: 1280 },
      height: { ideal: 960 },
    },
    audio: false,
  };

  stream = await navigator.mediaDevices.getUserMedia(constraints);
  DOM.webcam.srcObject = stream;
  await DOM.webcam.play();
}

/**
 * Start the webcam stream and load the ML model.
 * Enumerates devices and picks the first real (non-virtual) camera.
 */
async function startCamera() {
  try {
    // First, request a temporary stream to get permission
    // (labels are blank until permission is granted)
    const tempStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: false,
    });
    // Stop temp stream immediately — we just needed the permission grant
    tempStream.getTracks().forEach((t) => t.stop());

    // Now enumerate devices (labels are populated after permission)
    videoDevices = await enumerateVideoDevices();

    if (videoDevices.length === 0) {
      throw { name: 'NotFoundError', message: 'No camera found' };
    }

    // Pick the first non-virtual camera (index 0 after sorting)
    currentDeviceIndex = 0;
    await openCameraByDeviceId(videoDevices[currentDeviceIndex].deviceId);

    console.log(`✅ Using camera: ${videoDevices[currentDeviceIndex].label || 'Camera 0'}`);

    // Show classifier, hide intro & error
    DOM.introSection.classList.add('hidden');
    DOM.errorSection.classList.add('hidden');
    DOM.classifierSection.classList.remove('hidden');

    // Update toggle button label
    updateToggleBtnLabel();

    // Load model (only on first launch)
    if (!model) {
      await loadModel();
    }

    // Start classification loop
    startClassificationLoop();
  } catch (err) {
    console.error('Camera error:', err);
    handleCameraError(err);
  }
}

/**
 * Stop the webcam stream and classification.
 */
function stopCamera() {
  // Stop classification loop
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
    animFrameId = null;
  }

  // Stop all tracks
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  DOM.webcam.srcObject = null;

  // Reset UI
  DOM.classifierSection.classList.add('hidden');
  DOM.introSection.classList.remove('hidden');
  DOM.overlay.classList.remove('visible');
  DOM.scanLine.classList.remove('active');
}

/**
 * Cycle to the next available camera.
 */
async function toggleCamera() {
  if (videoDevices.length <= 1) {
    console.log('Only one camera available, nothing to toggle.');
    return;
  }

  // Move to next device (wrapping around)
  currentDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;

  try {
    await openCameraByDeviceId(videoDevices[currentDeviceIndex].deviceId);
    console.log(`🔄 Switched to: ${videoDevices[currentDeviceIndex].label || 'Camera ' + currentDeviceIndex}`);
    updateToggleBtnLabel();
  } catch (err) {
    console.error('Toggle camera error:', err);
    // Try the next one
    currentDeviceIndex = (currentDeviceIndex + 1) % videoDevices.length;
    try {
      await openCameraByDeviceId(videoDevices[currentDeviceIndex].deviceId);
      updateToggleBtnLabel();
    } catch (err2) {
      console.error('Fallback camera also failed:', err2);
    }
  }
}

/**
 * Update the toggle button text to show which camera is active.
 */
function updateToggleBtnLabel() {
  if (videoDevices.length <= 1) {
    DOM.toggleCameraBtn.textContent = '📷 Only Camera';
    DOM.toggleCameraBtn.disabled = true;
    return;
  }
  const label = videoDevices[currentDeviceIndex].label || `Camera ${currentDeviceIndex + 1}`;
  // Shorten long labels
  const short = label.length > 25 ? label.slice(0, 22) + '…' : label;
  DOM.toggleCameraBtn.textContent = `🔄 ${short}`;
  DOM.toggleCameraBtn.disabled = false;
}

/**
 * Handle camera errors gracefully.
 */
function handleCameraError(err) {
  DOM.introSection.classList.add('hidden');
  DOM.classifierSection.classList.add('hidden');
  DOM.errorSection.classList.remove('hidden');

  if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
    DOM.errorMessage.textContent =
      'Camera access was denied. Please allow camera permissions in your browser settings and reload the page.';
  } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
    DOM.errorMessage.textContent =
      'No camera was found on this device. Please connect a webcam and try again.';
  } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
    DOM.errorMessage.textContent =
      'Your camera is in use by another application. Please close other apps using the camera and try again.';
  } else {
    DOM.errorMessage.textContent =
      `An unexpected error occurred: ${err.message}. Please try again.`;
  }
}

// ──────────────────────────────────────────────
// 6. MODEL LOADING
// ──────────────────────────────────────────────

/**
 * Load the MobileNet model (or swap in your custom model here).
 *
 * ────────────────────────────────────────────
 * HOW TO USE A CUSTOM TEACHABLE MACHINE MODEL
 * ────────────────────────────────────────────
 * 1. Train a model at https://teachablemachine.withgoogle.com
 * 2. Export → TensorFlow.js → Copy the model URL
 * 3. Replace the loadModel() body with:
 *
 *    const modelURL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/model.json';
 *    const metadataURL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/metadata.json';
 *    model = await tmImage.load(modelURL, metadataURL);
 *
 * 4. Add this script tag to index.html:
 *    <script src="https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8/dist/teachablemachine-image.min.js"></script>
 *
 * 5. Update classifyFrame() to use model.predict(DOM.webcam) instead of model.classify()
 * ────────────────────────────────────────────
 */
async function loadModel() {
  DOM.loadingSpinner.classList.remove('hidden');

  try {
    // Load MobileNet v2 with top-k = 5 predictions
    model = await mobilenet.load({ version: 2, alpha: 1.0 });
    console.log('✅ MobileNet model loaded successfully.');
  } catch (err) {
    console.error('Model loading failed:', err);
    DOM.loadingSpinner.querySelector('p').textContent = 'Model failed to load. Retrying…';
    // Retry once
    try {
      model = await mobilenet.load({ version: 2, alpha: 0.5 }); // lighter version
      console.log('✅ MobileNet (lighter) model loaded on retry.');
    } catch (retryErr) {
      console.error('Model retry failed:', retryErr);
      DOM.loadingSpinner.querySelector('p').textContent =
        '❌ Failed to load model. Check your connection.';
      return;
    }
  }

  DOM.loadingSpinner.classList.add('hidden');
  DOM.scanLine.classList.add('active');
}

// ──────────────────────────────────────────────
// 7. CLASSIFICATION LOOP
// ──────────────────────────────────────────────

/**
 * Start the real-time classification loop using requestAnimationFrame.
 * Throttled to ~4 classifications per second to balance performance.
 */
function startClassificationLoop() {
  let lastTime = 0;
  const INTERVAL = 250; // ms between classifications

  function loop(timestamp) {
    animFrameId = requestAnimationFrame(loop);

    if (timestamp - lastTime < INTERVAL) return;
    lastTime = timestamp;

    if (!model || isClassifying) return;
    classifyFrame();
  }

  animFrameId = requestAnimationFrame(loop);
}

/**
 * Classify the current video frame.
 */
async function classifyFrame() {
  if (!model || !DOM.webcam.videoWidth) return;

  isClassifying = true;

  try {
    // Get top 3 predictions from MobileNet
    const predictions = await model.classify(DOM.webcam, 3);

    if (predictions && predictions.length > 0) {
      const topPred = predictions[0];
      const className = topPred.className.split(',')[0].trim();
      const confidence = topPred.probability;

      // Map to garbage category
      const garbage = classifyGarbage(className);

      // Update UI
      updateUI(garbage, confidence, className);
    }
  } catch (err) {
    console.error('Classification error:', err);
  }

  isClassifying = false;
}

// ──────────────────────────────────────────────
// 8. UI UPDATES
// ──────────────────────────────────────────────

/**
 * Update all UI elements with the classification result.
 */
function updateUI(garbage, confidence, rawLabel) {
  const confPercent = Math.round(confidence * 100);
  const categoryName = garbage.category === 'unknown'
    ? 'Analyzing…'
    : capitalize(garbage.category);

  // Video overlay
  DOM.overlay.classList.add('visible');
  DOM.overlayCategory.textContent = `${garbage.icon} ${categoryName}`;
  DOM.overlayConfidence.textContent = `${confPercent}%`;

  // Result panel
  DOM.resultIcon.textContent = garbage.icon;
  DOM.resultIcon.style.borderColor = garbage.color;
  DOM.resultIcon.style.background = hexToRgba(garbage.color, 0.1);
  DOM.resultLabel.textContent = categoryName;
  DOM.resultLabel.style.color = garbage.color || 'var(--white)';
  DOM.resultRaw.textContent = `MobileNet: "${rawLabel}"`;

  // Confidence bar
  DOM.confidenceFill.style.width = confPercent + '%';
  DOM.confidenceFill.style.background = getConfidenceGradient(confPercent);
  DOM.confidenceText.textContent = confPercent + '%';

  // Highlight active category chip
  const chips = DOM.categoriesGrid.querySelectorAll('.cat-chip');
  chips.forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.category === garbage.category);
  });

  // Add to history (avoid duplicates within 2 seconds)
  addToHistory(categoryName, confPercent);
}

// History dedup timer
let lastHistoryEntry = '';
let lastHistoryTime = 0;

function addToHistory(category, confidence) {
  const now = Date.now();
  if (category === lastHistoryEntry && now - lastHistoryTime < 2000) return;
  if (category === 'Analyzing…') return;

  lastHistoryEntry = category;
  lastHistoryTime = now;

  // Remove "no detections" placeholder
  const empty = DOM.historyList.querySelector('.history-empty');
  if (empty) empty.remove();

  const li = document.createElement('li');
  const time = new Date().toLocaleTimeString();
  li.innerHTML = `
    <span class="hist-cat">${category}</span>
    <span class="hist-conf">${confidence}%</span>
    <span class="hist-time">${time}</span>
  `;

  DOM.historyList.prepend(li);

  // Keep max 20 entries
  while (DOM.historyList.children.length > 20) {
    DOM.historyList.lastChild.remove();
  }

  history.push({ category, confidence, time });
}

// ──────────────────────────────────────────────
// 9. SNAPSHOT
// ──────────────────────────────────────────────

function takeSnapshot() {
  const canvas = DOM.snapshotCanvas;
  const ctx = canvas.getContext('2d');
  canvas.width = DOM.webcam.videoWidth;
  canvas.height = DOM.webcam.videoHeight;
  ctx.drawImage(DOM.webcam, 0, 0);

  // Download as image
  const link = document.createElement('a');
  link.download = `ecolens-snapshot-${Date.now()}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ──────────────────────────────────────────────
// 10. HELPERS
// ──────────────────────────────────────────────

function capitalize(str) {
  if (str === 'ewaste') return 'E-Waste';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function hexToRgba(hex, alpha) {
  if (!hex || !hex.startsWith('#')) return `rgba(156,163,175,${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function getConfidenceGradient(percent) {
  if (percent > 70) return 'linear-gradient(90deg, #059669, #34D399)';
  if (percent > 40) return 'linear-gradient(90deg, #D97706, #F59E0B)';
  return 'linear-gradient(90deg, #DC2626, #F87171)';
}

// ──────────────────────────────────────────────
// 11. EVENT LISTENERS
// ──────────────────────────────────────────────

DOM.startBtn.addEventListener('click', startCamera);
DOM.stopBtn.addEventListener('click', stopCamera);
DOM.retryBtn.addEventListener('click', startCamera);
DOM.toggleCameraBtn.addEventListener('click', toggleCamera);
DOM.snapshotBtn.addEventListener('click', takeSnapshot);

// ──────────────────────────────────────────────
// 12. INITIALIZATION
// ──────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  createParticles();
  console.log('🌿 EcoLens initialized. Click "Launch Camera" to start.');
});
