import multer from 'multer';
import path from 'path';

/**
 * Memory storage — files are uploaded to Cloudinary (no local disk use for product images).
 */
const storage = multer.memoryStorage();

const checkFileType = (file, cb) => {
  const filetypes = /jpe?g|png|webp|gif/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);
  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error('Images only (jpeg, jpg, png, webp, gif)'));
};

export const uploadProductImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    checkFileType(file, cb);
  },
});
