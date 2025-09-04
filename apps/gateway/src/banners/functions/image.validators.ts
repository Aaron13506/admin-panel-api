/**
 * Function for validate if base64 is a valid image file
 */

export function isValidImageBase64(base64: string): boolean {
  const regex = /^data:image\/(png|jpeg|jpg|gif);base64,/;
  let pureBase64 = base64;

  if (regex.test(base64)) {
    pureBase64 = base64.split(',')[1];
  }

  try {
    const buffer = Buffer.from(pureBase64, 'base64');
    // PNG signature
    const pngSignature = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    // JPEG signature
    const jpegSignature = Buffer.from([0xff, 0xd8]);
    // GIF signatures
    const gif89a = Buffer.from('GIF89a', 'ascii');
    const gif87a = Buffer.from('GIF87a', 'ascii');

    if (Buffer.compare(buffer.subarray(0, 8), pngSignature) === 0) {
      return true;
    }
    if (Buffer.compare(buffer.subarray(0, 2), jpegSignature) === 0) {
      return true;
    }
    const gifHeader = buffer.subarray(0, 6);
    if (
      Buffer.compare(gifHeader, gif89a) === 0 ||
      Buffer.compare(gifHeader, gif87a) === 0
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
