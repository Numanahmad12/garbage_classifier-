# 🌿 EcoLens — AI Garbage Classifier

> **Real-time garbage classification using your webcam and AI.**  
> Identify Plastic, Paper, Glass, Metal, Organic, and E-waste instantly — 100% client-side, no server required.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-FF6F00?logo=tensorflow&logoColor=white)

---

## 📋 Table of Contents

- [Features](#-features)
- [How It Works](#-how-it-works)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Using a Custom Model (Teachable Machine)](#-using-a-custom-model-teachable-machine)
- [Deployment](#-deployment)
  - [GitHub Pages](#option-a-github-pages-free)
  - [Vercel](#option-b-vercel-free)
- [Tech Stack](#-tech-stack)
- [License](#-license)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📷 **Webcam Integration** | Securely requests camera permissions and renders a live video feed |
| 🤖 **Real-Time Classification** | Continuously processes video frames (~4 fps) through MobileNet |
| 🏷️ **6 Waste Categories** | Plastic, Paper, Glass, Metal, Organic, E-Waste |
| 📊 **Confidence Meter** | Visual confidence bar with color-coded thresholds |
| 📜 **Detection History** | Rolling list of recent detections with timestamps |
| 📸 **Snapshot** | Download a PNG of the current frame |
| 🔄 **Camera Toggle** | Switch between front and rear cameras (mobile) |
| 🔒 **100% Client-Side** | No data ever leaves the user's browser |
| 📱 **Responsive** | Works on desktop, tablet, and mobile |
| 🎨 **Modern Eco-Theme** | Glassmorphism, animations, dark mode with green accents |
| ⚠️ **Error Handling** | Graceful messages for denied permissions, missing cameras, etc. |

---

## 🧠 How It Works

### Architecture

```
┌─────────────┐    ┌──────────────────┐    ┌──────────────────────┐
│   Webcam     │───▶│  TensorFlow.js   │───▶│  Category Mapper     │
│  (getUserMedia)   │  MobileNet v2    │    │  (keyword matching)  │
└─────────────┘    └──────────────────┘    └──────────┬───────────┘
                                                      │
                                           ┌──────────▼───────────┐
                                           │   UI Update          │
                                           │  • Overlay           │
                                           │  • Confidence bar    │
                                           │  • Category chips    │
                                           │  • History log       │
                                           └──────────────────────┘
```

### Step-by-Step

1. **Camera Access** — The app requests webcam permission via `navigator.mediaDevices.getUserMedia()`. The video stream is rendered in a `<video>` element, mirrored for natural interaction.

2. **Model Loading** — TensorFlow.js loads MobileNet v2 (pre-trained on ImageNet with 1,000 classes) directly in the browser. The model weights are fetched from a CDN and cached by the browser.

3. **Classification Loop** — A `requestAnimationFrame` loop runs at ~4 classifications/second. Each iteration:
   - Captures the current video frame
   - Passes it through MobileNet to get the top-3 predictions
   - Takes the highest-confidence prediction

4. **Category Mapping** — The MobileNet class name (e.g., "water bottle", "banana") is matched against a keyword dictionary that maps ~200 common objects to 6 garbage categories (Plastic, Paper, Glass, Metal, Organic, E-Waste).

5. **UI Feedback** — Results are displayed as:
   - A text overlay on the video feed (category + confidence %)
   - A detailed panel below with icon, label, confidence bar, and active category chip
   - A scrollable history of recent detections

### Key Files

| File | Purpose |
|---|---|
| `index.html` | Page structure, semantic HTML5, CDN imports |
| `style.css` | Complete styling with CSS custom properties, glassmorphism, animations |
| `script.js` | Webcam control, model loading, classification loop, category mapping, UI logic |

---

## 📁 Project Structure

```
garbage_classifier/
├── index.html      # Main HTML page
├── style.css       # Styles (eco-themed, responsive)
├── script.js       # Application logic + ML
└── README.md       # This file
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- A webcam (built-in or external)
- (Optional) [Git](https://git-scm.com/) installed
- (Optional) A local HTTP server (required for some browsers due to CORS)

### Run Locally

**Option A: Just open the file** (works in most browsers)

```bash
# Simply double-click index.html or open it in your browser
```

**Option B: Use a local server** (recommended)

```bash
# Using Python 3
cd garbage_classifier
python -m http.server 8000
# Then open http://localhost:8000

# Or using Node.js (npx)
npx serve .
# Then open the URL shown in the terminal

# Or using VS Code
# Install the "Live Server" extension and click "Go Live"
```

### Initialize a Git Repository and Push to GitHub

```bash
# 1. Navigate to the project folder
cd garbage_classifier

# 2. Initialize a new Git repository
git init

# 3. Add all files to staging
git add .

# 4. Create the first commit
git commit -m "feat: initial EcoLens garbage classifier app"

# 5. Create a new repository on GitHub
#    Go to https://github.com/new
#    - Repository name: garbage_classifier (or any name you like)
#    - Make it Public
#    - Do NOT initialize with README (we already have one)
#    - Click "Create repository"

# 6. Add the remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/garbage_classifier.git

# 7. Push to GitHub
git branch -M main
git push -u origin main
```

---

## 🧪 Using a Custom Model (Teachable Machine)

The app is architected so you can easily swap in a custom-trained model. Here's how:

### Step 1: Train Your Model

1. Go to [Google Teachable Machine](https://teachablemachine.withgoogle.com/train/image)
2. Create classes for each waste category: `Plastic`, `Paper`, `Glass`, `Metal`, `Organic`, `E-Waste`
3. Use your webcam or upload images to train each class
4. Click **Train Model** and wait for training to complete
5. Click **Export Model** → **TensorFlow.js** → **Upload** → Copy the shareable model URL

### Step 2: Update the Code

1. **Add the Teachable Machine library** to `index.html` (before `script.js`):

```html
<script src="https://cdn.jsdelivr.net/npm/@teachablemachine/image@0.8/dist/teachablemachine-image.min.js"></script>
```

2. **Replace the `loadModel()` function** in `script.js`:

```javascript
async function loadModel() {
  DOM.loadingSpinner.classList.remove('hidden');

  const modelURL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/model.json';
  const metadataURL = 'https://teachablemachine.withgoogle.com/models/YOUR_MODEL_ID/metadata.json';

  model = await tmImage.load(modelURL, metadataURL);
  console.log('✅ Custom Teachable Machine model loaded.');

  DOM.loadingSpinner.classList.add('hidden');
  DOM.scanLine.classList.add('active');
}
```

3. **Replace the `classifyFrame()` function** in `script.js`:

```javascript
async function classifyFrame() {
  if (!model || !DOM.webcam.videoWidth) return;
  isClassifying = true;

  try {
    const predictions = await model.predict(DOM.webcam);

    // Find the top prediction
    let topPred = predictions[0];
    for (const p of predictions) {
      if (p.probability > topPred.probability) topPred = p;
    }

    const category = topPred.className.toLowerCase();
    const confidence = topPred.probability;

    // Build garbage object
    const garbage = CATEGORY_MAP[category] || {
      category: category,
      icon: '♻️',
      color: '#34D399',
      keywords: [],
    };
    garbage.category = category;

    updateUI(garbage, confidence, topPred.className);
  } catch (err) {
    console.error('Classification error:', err);
  }

  isClassifying = false;
}
```

---

## 🌍 Deployment

### Option A: GitHub Pages (Free)

GitHub Pages serves static files directly from your repository.

```bash
# Make sure your code is pushed to GitHub first (see above)

# Then:
# 1. Go to your GitHub repository page
# 2. Click "Settings" → "Pages" (in the left sidebar)
# 3. Under "Source", select:
#    - Branch: main
#    - Folder: / (root)
# 4. Click "Save"
# 5. Wait 1-2 minutes, then visit:
#    https://YOUR_USERNAME.github.io/garbage_classifier/
```

> **Note:** GitHub Pages requires HTTPS, which is automatically enabled. Camera access (`getUserMedia`) requires HTTPS or `localhost`, so GitHub Pages is perfect for this app.

### Option B: Vercel (Free)

Vercel can deploy static sites with zero configuration.

```bash
# 1. Install the Vercel CLI
npm install -g vercel

# 2. Navigate to your project
cd garbage_classifier

# 3. Deploy
vercel

# Follow the prompts:
# - Set up and deploy? → Y
# - Which scope? → Select your account
# - Link to existing project? → N
# - Project name? → garbage-classifier
# - Directory? → ./
# - Override settings? → N

# 4. Your site will be live at the URL shown (e.g., https://garbage-classifier.vercel.app)

# For production deployment:
vercel --prod
```

**Alternative: Deploy via Vercel Dashboard**

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **"New Project"**
3. Import your `garbage_classifier` repository
4. Click **"Deploy"** — no configuration needed
5. Your app is live!

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic page structure, `<video>` for webcam |
| **CSS3** | Custom properties, glassmorphism, responsive design, animations |
| **Vanilla JavaScript** | Application logic, DOM manipulation, async/await |
| **TensorFlow.js** | Client-side ML inference engine |
| **MobileNet v2** | Pre-trained image classification model (ImageNet) |

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

---

<p align="center">
  Built with 🌱 for a cleaner planet
</p>
