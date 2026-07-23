import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    prompt: {
      type: String,
      required: true,
    },
    imageData: {
      type: String, // Store as Base64 string: 'data:image/jpeg;base64,...'
      required: true,
    },
  },
  { timestamps: true }
);

const ImageModel = mongoose.model('Image', imageSchema);

export default ImageModel;
