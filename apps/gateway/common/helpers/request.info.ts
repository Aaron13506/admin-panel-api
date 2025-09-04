/**
 * Extract information from request like agent, device, browser and IP
 */

import { Request } from 'express';
import { UAParser } from 'ua-parser-js';

/**
 * Extract information from request like agent, device, browser and IP
 */
function getRequestInfo(req: Request) {
  const ua = req.headers['user-agent'] || '';
  const parser = new UAParser(ua);

  // Obtener info de dispositivo
  const device = parser.getDevice(); // {vendor, model, type}

  // Obtener info del navegador
  const browser = parser.getBrowser(); // {name, version, major}

  // Obtener la IP
  // - Primero intenta la IP real si estás detrás de un proxy
  // - Si no, usa req.connection.remoteAddress o req.ip
  const ip =
    req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
    req.socket.remoteAddress ||
    req.ip ||
    'IP no disponible';

  return {
    deviceType: device.type || 'desktop',
    deviceVendor: device.vendor || null,
    deviceModel: device.model || null,
    browserName: browser.name || 'desconocido',
    browserVersion: browser.version || 'desconocido',
    ip,
  };
}

export default getRequestInfo;
