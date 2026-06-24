const cloudinary = require('cloudinary').v2;

// Configure Cloudinary if env variables are present
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

/**
 * Uploads a local file to Cloudinary.
 * Returns the secure URL if successful, otherwise null.
 */
async function uploadToCloudinary(localFilePath, folder = 'resumes') {
  if (!cloudinary.config().cloud_name) {
    // Cloudinary not configured – skip upload
    return null;
  }
  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: 'auto',
    });
    return result.secure_url || null;
  } catch (err) {
    console.error('Cloudinary upload failed:', err.message);
    return null;
  }
}

module.exports = { uploadToCloudinary };
