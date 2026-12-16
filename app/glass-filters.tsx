const shapes = [
  { name: "round", strength: 14 },
  { name: "pill", strength: 12 },
] as const;

export default function GlassFilters() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        {shapes.map(({ name, strength }) => (
          <filter key={name} id={`raynote-glass-${name}`} x="0" y="0" width="100%" height="100%"
            colorInterpolationFilters="sRGB">
            <feImage href={`/glass-${name}.png`} preserveAspectRatio="none" result="edgeNormals" />
            <feDisplacementMap in="SourceGraphic" in2="edgeNormals" scale={strength}
              xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
