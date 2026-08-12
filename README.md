# 🎨 ImagineAI - Full-Stack AI Image Generator (SDXL & Pollinations)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v19-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-v6-purple.svg)](https://vitejs.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Supported-brightgreen.svg)](https://www.mongodb.com/)

**ImagineAI** is a state-of-the-art web application that converts natural text prompts into stunning, high-resolution visual artwork using **Stable Diffusion XL (SDXL 1.0)** and **Pollinations.ai**. It features a modern, responsive user interface built with React + Vite, backed by an Express backend and MongoDB database for persistable artwork galleries.

---

## 🌟 Key Features

- **🚀 Dual AI Generation Engine**:
  - Primary engine powered by Hugging Face Router API (**Stable Diffusion XL 1.0** / Together AI provider).
  - Seamless, zero-downtime automatic fallback to **Pollinations.ai** free engine if primary API rate limits or keys are unavailable.
- **🖼️ Interactive Gallery & History Showcase**: Automatically saves generated artwork (Base64 data URI format) to **MongoDB**, allowing users to view, reload, and explore past creations.
- **⚡ Ultra-Fast Local Development**: Powered by Vite and Express ES module structure.
- **📱 Dynamic Glassmorphism UI**: Premium dark mode design with sleek CSS animations, loading spinners, responsive grids, and interactive prompt cards.
- **🛡️ Resilience & Offline-First DB Handling**: Server gracefully handles MongoDB connection status so users can still generate art even without local DB setup.

---

## 🏗️ System Architecture

```mermaid
graph TD
    User([👤 User / Browser])
    Frontend[⚛️ React Frontend - Vite]
    Backend[🟢 Node.js / Express Backend]
    HF[🤗 Hugging Face Router / SDXL 1.0]
    Pollinations[🌸 Pollinations.ai API]
    MongoDB[(🍃 MongoDB Database)]

    User -->|Enters Text Prompt| Frontend
    Frontend -->|POST /api/images/generate| Backend
    Backend -->|1. Try SDXL Generation| HF
    HF -- Failure / Rate Limit --> Backend
    Backend -->|2. Fallback Generation| Pollinations
    Backend -->|Base64 Image Response| Frontend
    Backend -->|Save Artwork & Prompt| MongoDB
    Frontend -->|GET /api/images| Backend
    Backend -->|Fetch Gallery Showcase| MongoDB
```

---

## 🛠️ Tech Stack & Technologies Used

### Frontend
- **React 19**: Modern component-driven UI library.
- **Vite 6**: Next-generation lightning-fast frontend tooling.
- **Vanilla CSS3**: Styled with CSS variables, custom keyframe loading animations, glassmorphism UI, and grid/flexbox layouts.

### Backend
- **Node.js & Express.js**: Asynchronous RESTful API backend architecture using ES Modules (`import`/`export`).
- **Mongoose**: ODM library for MongoDB to structure and store image models with timestamps.
- **Dotenv**: Environment variable security management.
- **CORS**: Cross-Origin Resource Sharing enablement for frontend API calls.

### AI Models & External Services
- **Stability AI - Stable Diffusion XL 1.0**: High-detail 1024x1024 text-to-image synthesis model.
- **Pollinations.ai API**: Free, unlimited fallback image inference provider.

---

## 📖 Step-by-Step Explanation of Codebase Components

### 1. Backend Server Entrypoint (`backend/server.js`)
- Initializes Express app and loads environment configurations via `dotenv`.
- Sets request payload limits (`express.json({ limit: '50mb' })`) to accommodate large Base64-encoded image payloads.
- Connects to MongoDB asynchronously using `connectDB()`.
- Binds all image route handlers to the `/api/images` endpoint.

### 2. Database Connection & Schema (`backend/db.js` & `backend/models/ImageModel.js`)
- **`db.js`**: Connects to the URI specified in `.env` (`MONGO_URI`). Includes error handling to ensure the backend stays online even if MongoDB is not running locally.
- **`ImageModel.js`**: Defines the `Image` collection schema with `prompt` (String) and `imageData` (Base64 string) alongside automatic `timestamps` (`createdAt`, `updatedAt`).

### 3. Smart Fallback Image Generation (`backend/routes/imageRoutes.js`)
- **`POST /api/images/generate`**:
  1. Reads `HF_TOKEN` from environment variables.
  2. Sends request to Hugging Face Router endpoint (`https://router.huggingface.co/together/v1/images/generations`).
  3. Converts binary image buffer into a Data URL Base64 format (`data:image/jpeg;base64,...`).
  4. If Hugging Face API throws an error or token is missing, automatically switches execution to **Pollinations.ai** fallback URL to guarantee image delivery.
  5. Attempts saving the successful output into MongoDB and sends JSON response back to client.
- **`GET /api/images`**: Retrieves all previously saved artwork sorted by newest first (`createdAt: -1`).

### 4. React Single Page Application (`frontend/src/App.jsx`)
- Controls application state: prompt string, loading/generating states, active preview image, and gallery history.
- `fetchHistory()` automatically loads saved gallery on initial render via `useEffect`.
- `handleGenerate()` submits prompt to backend API, manages spinner animation, and prepends newly generated artwork to local history state.

---

## 🚀 Quickstart & Setup Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Git](https://git-scm.com/)
- Optional: [MongoDB](https://www.mongodb.com/) (local service or MongoDB Atlas)

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/SparshRoy02/AI-Image-Generator.git
cd AI-Image-Generator
```

---

### Step 2: Configure Environment Variables
Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ai-image-generator
HF_TOKEN=your_huggingface_user_access_token_here
```
> **Note**: If `HF_TOKEN` is omitted, the system seamlessly uses the free Pollinations engine.

---

### Step 3: Install & Start Backend
```bash
cd backend
npm install
npm run dev
```
The backend server will run on `http://localhost:5000`.

---

### Step 4: Install & Start Frontend
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Backend API health check |
| `POST` | `/api/images/generate` | Generates AI image from prompt (SDXL / Pollinations) |
| `POST` | `/api/images/save` | Saves artwork manually to MongoDB |
| `GET` | `/api/images` | Retrieves all saved artwork from gallery |

---

## 🎯 Usage Instructions

1. Launch both Backend (`localhost:5000`) and Frontend (`localhost:5173`).
2. Type a detailed prompt into the text area (e.g., *"A cybernetic owl resting on a neon tree branch, photorealistic, 8k resolution"*).
3. Click **Generate Artwork**.
4. Watch the glowing loading animation while the AI generates your masterpiece.
5. Click on any thumbnail in the **Gallery Showcase** to view previous generations in full view.

---

## 🏁 Project Conclusion

The **ImagineAI Image Generator** demonstrates how modern web stacks can integrate generative artificial intelligence into responsive end-user applications. By engineering a dual-engine API pipeline featuring Hugging Face SDXL 1.0 with automatic Pollinations fallback, the project ensures **high reliability, zero downtime, and complete accessibility**.

Storing generated images directly as Base64 strings in MongoDB allows for persistent gallery showcase features without needing complex cloud file storage setups. This codebase serves as an ideal baseline for building creative AI software, design tools, and media generation suites.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.