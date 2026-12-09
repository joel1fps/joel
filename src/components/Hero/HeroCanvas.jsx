export default function HeroCanvas({ imgRef, src, ready, onLoad, onError }) {
  return (
    <img
      ref={imgRef}
      src={src}
      width="1672"
      height="941"
      fetchPriority="high"
      decoding="async"
      draggable={false}
      alt=""
      aria-hidden="true"
      className={`hero-portrait ${ready ? 'is-ready' : ''}`}
      onLoad={onLoad}
      onError={onError}
    />
  )
}
