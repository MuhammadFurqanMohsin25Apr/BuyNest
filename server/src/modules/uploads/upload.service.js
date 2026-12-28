import { createHash } from 'node:crypto';
import { env } from '../../config/env.js';

const FOLDER = 'buynest/products';

// Cloudinary's signature: the parameters sorted by name, joined like a query string,
// followed by the API secret, then hashed.
export const sign = (params) =>
  createHash('sha1')
    .update(
      Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + env.CLOUDINARY_API_SECRET
    )
    .digest('hex');

// Lets an admin's browser upload one image directly to Cloudinary. The secret never leaves the server,
// and because these parameters are signed the browser cannot change them.
export function createUploadSignature() {
  const params = {
    allowed_formats: 'jpg,jpeg,png,webp',
    folder: FOLDER,
    timestamp: Math.floor(Date.now() / 1000), // Cloudinary rejects signatures older than an hour
    transformation: 'c_limit,w_1600,h_1600', // shrink huge photos before they are stored
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    fields: { ...params, api_key: env.CLOUDINARY_API_KEY, signature: sign(params) },
  };
}
