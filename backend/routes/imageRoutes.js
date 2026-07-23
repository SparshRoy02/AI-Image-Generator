import express from 'express';
import ImageModel from '../models/ImageModel.js';

const router = express.Router();

// @route   GET /api/images/config
// @desc    Get config
router.get('/config', (req, res) => {
  res.json({
    hfToken: '',
  });
});

// @route   POST /api/images/save
// @desc    Save generated image to MongoDB
router.post('/save', async (req, res) => {
  const { prompt, imageData } = req.body;

  if (!prompt || !imageData) {
    return res.status(400).json({ error: 'Prompt and imageData are required' });
  }

  try {
    const savedImage = await ImageModel.create({
      prompt,
      imageData,
    });
    res.json({ success: true, image: savedImage });
  } catch (error) {
    console.error('Save image error:', error);
    res.status(500).json({ error: 'Failed to save image to database' });
  }
});

// @route   POST /api/images/generate
// @desc    Generate image from text prompt via Together AI provider (with automatic fallback to Pollinations.ai)
router.post('/generate', async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  let base64Image = null;
  let methodUsed = 'Together AI (Hugging Face Router)';

  try {
    console.log(`Attempting to generate image via Hugging Face Router for prompt: "${prompt}"...`);

    const token = process.env.HF_TOKEN;
    const model = 'stabilityai/stable-diffusion-xl-base-1.0';
    const togetherUrl = 'https://router.huggingface.co/together/v1/images/generations';

    const response = await fetch(togetherUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: prompt.trim(),
        model: model
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HF Router Error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    if (!data.data || data.data.length === 0 || !data.data[0].url) {
      throw new Error('Invalid response structure received from Hugging Face Router');
    }

    const imageUrl = data.data[0].url;
    console.log(`Image generated. Downloading from Together AI: ${imageUrl}`);

    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      throw new Error(`Failed to download image from host: ${imgRes.statusText}`);
    }

    const arrayBuffer = await imgRes.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    base64Image = `data:image/jpeg;base64,${buffer.toString('base64')}`;

  } catch (error) {
    console.warn(`Hugging Face generation failed: ${error.message}. Triggering automatic fallback to Pollinations.ai...`);
    methodUsed = 'Pollinations.ai (Free Fallback)';
    
    try {
      // Free unlimited fallback API (using stable diffusion / flux under the hood)
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.trim())}?width=1024&height=1024&nologo=true&seed=${Math.floor(Math.random() * 100000)}`;
      
      console.log(`Requesting image from Pollinations: ${fallbackUrl}`);
      const fallbackRes = await fetch(fallbackUrl);
      
      if (!fallbackRes.ok) {
        throw new Error(`Pollinations API returned status: ${fallbackRes.status}`);
      }

      const arrayBuffer = await fallbackRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64Image = `data:image/jpeg;base64,${buffer.toString('base64')}`;
      console.log('Successfully generated image via Pollinations.ai fallback.');

    } catch (fallbackError) {
      console.error('All image generation methods failed:', fallbackError);
      return res.status(500).json({
        error: 'Failed to generate image. All generation providers are currently unavailable.',
        details: fallbackError.message
      });
    }
  }

  // Save the successful image to the database
  let savedImage = null;
  try {
    savedImage = await ImageModel.create({
      prompt,
      imageData: base64Image,
    });
    console.log(`Saved generated image (via ${methodUsed}) to MongoDB.`);
  } catch (dbErr) {
    console.error('Failed to save image to MongoDB (offline?):', dbErr.message);
  }

  res.json({
    success: true,
    prompt,
    imageData: base64Image,
    _id: savedImage ? savedImage._id : Date.now().toString(),
    createdAt: savedImage ? savedImage.createdAt : new Date(),
    method: methodUsed
  });
});

// @route   GET /api/images
// @desc    Get all generated images
router.get('/', async (req, res) => {
  try {
    const images = await ImageModel.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (error) {
    console.error('Fetch images error:', error);
    res.json([]);
  }
});

export default router;
