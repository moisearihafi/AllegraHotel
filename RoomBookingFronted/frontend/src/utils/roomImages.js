export const ROOM_IMAGES_MAP = {
  SINGLE: ['/rooms/1.jpeg', '/rooms/1a.jpeg', '/rooms/1b.jpeg'],
  DOUBLE: ['/rooms/2.jpeg', '/rooms/2a.jpeg', '/rooms/2b.jpeg', '/rooms/2c.jpeg', '/rooms/2d.jpeg', '/rooms/2e.jpeg'],
  STANDARD: ['/rooms/1.jpeg', '/rooms/1a.jpeg', '/rooms/1b.jpeg'],
  DELUXE: ['/rooms/2.jpeg', '/rooms/2a.jpeg', '/rooms/2b.jpeg', '/rooms/2c.jpeg', '/rooms/2d.jpeg'],
  SUITE: [
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.29 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.28 AM (1).jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.31 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.25 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.21 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.23 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.54.58 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.22 AM (1).jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.55.20 AM.jpeg',
    '/rooms/WhatsApp Image 2026-03-30 at 2.54.57 AM.jpeg'
  ]
}

export const getRoomImage = (room) => {
  // 1. If an explicit image URL is provided (local path or external link), prioritize it
  const url = room.imageUrl || room.image;
  if (url && typeof url === 'string' && url.trim() !== '') {
    return url;
  }
  
  // 2. Fallback: Map by room type using our local collection
  const type = (room.roomType || room.type || 'STANDARD').toUpperCase();
  const images = ROOM_IMAGES_MAP[type] || ROOM_IMAGES_MAP.STANDARD;
  
  // Use room.id to consistently pick the same image for the same room
  const index = (room.id || 0) % images.length;
  return images[index];
}
