import { Readable } from 'node:stream';
import { cloudinary } from '../config/cloudinary.js';

/**
 * Upload a single image buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} [originalName] — used for logging only
 * @returns {Promise<string>} secure_url
 */
export function uploadImageBuffer(buffer, originalName = 'image') {
  const folder = (process.env.CLOUDINARY_FOLDER || 'luxecommerce/products').replace(/^\/+|\/+$/g, '');

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (err, result) => {
        if (err) {
          reject(err);
          return;
        }
        if (!result?.secure_url) {
          reject(new Error('Cloudinary returned no URL'));
          return;
        }
        resolve(result.secure_url);
      }
    );

    Readable.from(buffer).pipe(stream);
  });
}

/**
 * @param {Express.Multer.File[]} files
 * @returns {Promise<string[]>}
 */
export async function uploadManyToCloudinary(files) {
  const urls = [];
  for (const file of files) {
    const url = await uploadImageBuffer(file.buffer, file.originalname);
    urls.push(url);
  }
  return urls;
}
