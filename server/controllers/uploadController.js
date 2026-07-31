import asyncHandler from 'express-async-handler';
import { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { uploadManyToCloudinary } from '../utils/uploadToCloudinary.js';

/**
 * Accepts multipart files (field `images`) and returns Cloudinary `secure_url` values.
 */
export const uploadProductImagesHandler = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    res.status(503);
    throw new Error(
      'Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to server/.env'
    );
  }
  configureCloudinary();

  if (!req.files?.length) {
    res.status(400);
    throw new Error('No files uploaded');
  }

  const urls = await uploadManyToCloudinary(req.files);
  res.json({ images: urls });
});
