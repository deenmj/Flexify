const accepted = new Set(['image/jpeg', 'image/png', 'image/webp']);
export function imageFileFilter(_req, file, callback) {
  if (accepted.has(file.mimetype)) return callback(null, true);
  const error = new Error('Only JPEG, PNG and WebP images are allowed');
  error.status = 400;
  callback(error, false);
}
// Cloudinary additionally decodes and restricts formats of streamed uploads.
export function validImageSignature(buffer, mime) {
  if (!Buffer.isBuffer(buffer)) return false;
  if (mime === 'image/jpeg') return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mime === 'image/png') return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === 'image/webp') return buffer.length >= 12 && buffer.toString('ascii',0,4) === 'RIFF' && buffer.toString('ascii',8,12) === 'WEBP';
  return false;
}
