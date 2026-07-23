import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const BACKEND_URL = 'http://localhost:5000/api/images';

  // Fetch image history from backend
  const fetchHistory = async () => {
    try {
      const response = await fetch(BACKEND_URL);
      if (response.ok) {
        const data = await response.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch image history:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setGenerating(true);
    setError('');
    setPreviewImage('');

    try {
      const response = await fetch(`${BACKEND_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate image');
      }

      setPreviewImage(data.imageData);
      // Prepend to history local state
      setHistory((prev) => [data, ...prev]);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please check if your backend is running.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="app-container">
      <header>
        <h1 className="title">ImagineAI</h1>
        <p className="subtitle">Generate breathtaking masterpieces using Stable Diffusion XL 1.0</p>
      </header>

      <main>
        <section className="generator-section">
          <div className="control-panel">
            <h2 className="panel-title">
              <span>🪄</span> Create Magic
            </h2>
            <form onSubmit={handleGenerate} className="input-group">
              <div className="textarea-container">
                <textarea
                  placeholder="Describe the image you want to create in detail... (e.g. 'A futuristic city at sunset, neon billboards, cyber-punk aesthetic, digital art')"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={generating}
                />
              </div>

              {error && <p style={{ color: '#ef4444', fontSize: '0.9rem' }}>⚠️ {error}</p>}

              <button
                type="submit"
                className="btn-generate"
                disabled={generating || !prompt.trim()}
              >
                {generating ? (
                  <>
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Artwork</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className={`preview-container ${generating ? 'generating' : ''}`}>
            {generating ? (
              <div className="spinner-container">
                <div className="spinner"></div>
                <div className="loading-text">CRAFTING ARTWORK</div>
              </div>
            ) : previewImage ? (
              <img src={previewImage} alt="Generated Preview" className="preview-image" />
            ) : (
              <div className="placeholder-view">
                <div className="placeholder-icon">🌌</div>
                <p>Your generated artwork will appear here</p>
              </div>
            )}
          </div>
        </section>

        <section className="history-section">
          <div className="section-divider">
            <h2>Gallery Showcase</h2>
            <div className="line"></div>
          </div>

          <div className="history-grid">
            {history.length > 0 ? (
              history.map((item) => (
                <div
                  key={item._id}
                  className="history-card"
                  onClick={() => setPreviewImage(item.imageData)}
                >
                  <img src={item.imageData} alt={item.prompt} loading="lazy" />
                  <div className="card-overlay">
                    <p className="card-prompt" title={item.prompt}>{item.prompt}</p>
                    <p className="card-date">{formatDate(item.createdAt)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-history">
                <p>No artwork generated yet. Try creating your first image above!</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
