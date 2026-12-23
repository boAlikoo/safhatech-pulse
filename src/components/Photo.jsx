// Local photos from src/assets/images, looked up by file name.
const images = import.meta.glob('../assets/images/*', { eager: true, query: '?url', import: 'default' });

export default function Photo({ image, eager = false }) {
  const src = images['../assets/images/' + image.file];
  return src
    ? <img src={src} alt={image.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
    : null;
}
