export default function HeroCanvas({ canvasRef, ready }) {
  return <canvas ref={canvasRef} className={`hero-canvas ${ready ? 'is-ready' : ''}`} aria-hidden="true" />
}
