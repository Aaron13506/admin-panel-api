/**
 * Helper for validated if a URL is accessible.
 */
import axios from 'axios';

/**
 * Check if url is available
 *
 * @param url The url
 * @param method Get or Post
 * @returns True or false
 */
export async function isUrlAccessible(
  url: string,
  method: string = 'Post',
): Promise<boolean> {
  console.log(`Validating link ${url}`);

  let response: any;
  // Default to POST method, but allow GET as well
  if (method !== 'Get' && method !== 'Post') {
    throw new Error('Method must be either "Get" or "Post"');
  }

  try {
    if (method === 'Get') {
      response = await axios.get(url, {
        timeout: 3000,
        maxRedirects: 3,
      });
    } else {
      response = await axios.post(url, {
        timeout: 3000,
        maxRedirects: 3,
      });
    }
    console.log(response);

    return response.status >= 200 && response.status < 300;
  } catch {
    return false;
  }
}
