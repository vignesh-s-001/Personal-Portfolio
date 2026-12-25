export default function BrandMark({ size = 38, className = '' }) {
  return (
    <span
      className={`vs-logo-mark ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img src="/lion-logo.webp" alt="" />
    </span>
  )
}
