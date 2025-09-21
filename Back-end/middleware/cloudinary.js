const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');

// Configure Cloudinary using config file
const config = require('../config/default.json');
cloudinary.config({
  cloud_name: config.cloudinary.cloud_name,
  api_key: config.cloudinary.api_key,
  api_secret: config.cloudinary.api_secret,
});

/**
 * Middleware to upload an image to Cloudinary and attach the URL as req.body.img
 * Expects req.file.buffer (from multer) or req.files.image or no file at all
 */
const uploadToCloudinary = async (req, res, next) => {
  try {
    // Check if there's a file to upload
    let fileData;
    
    if (req.file && req.file.buffer) {
      // If using multer for file upload (single file)
      fileData = req.file.buffer;
    } else if (req.files && req.files.image && req.files.image.data) {
      // If using express-fileupload
      fileData = req.files.image.data;
    } else {
      // No image provided, skip upload
      req.body.img = null;
      return next();
    }

    // Convert buffer to readable stream
    const stream = Readable.from(fileData);
    const uploadStream = cloudinary.uploader.upload_stream(
      { 
        folder: 'problems',
        resource_type: 'auto'
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          return next(error);
        }
        req.body.img = result.secure_url; // Replace img with Cloudinary URL
        next();
      }
    );
    stream.pipe(uploadStream);
  } catch (err) {
    console.error('Cloudinary middleware error:', err);
    next(err);
  }
};

module.exports = uploadToCloudinary;
