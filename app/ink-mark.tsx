const marks = {
  oval: {
    viewBox: "0 0 260 76",
    paths: [
      "M235 18C195 2 94 1 38 15 13 21 2 32 6 43c6 18 69 29 137 26 54-2 105-13 110-31 4-15-35-27-88-30",
      "M11 47c12 10 49 19 92 22",
    ],
  },
  arrow: {
    viewBox: "0 0 146 89",
    paths: [
      "M140 12c-15 28-39 51-61 49-16-1-24-16-17-26 7-9 22-3 21 10-1 18-26 37-68 22",
      "M24 57c-3 5-8 9-15 8 5 4 8 10 8 16",
    ],
  },
  sweep: {
    viewBox: "0 0 178 77",
    paths: [
      "M172 9c-25 2-43 11-51 24-6 10 3 19 11 16 10-4 9-21-3-26-24-10-62 17-119 41",
      "M17 49 7 66l22 3",
    ],
  },
  up: {
    viewBox: "0 0 37 33",
    paths: ["M4 29C18 28 29 20 28 5", "M20 12 28 4l6 9"],
  },
} as const;

export default function InkMark({ variant, className }: {
  variant: keyof typeof marks;
  className?: string;
}) {
  const { viewBox, paths } = marks[variant];
  return (
    <svg className={className} viewBox={viewBox} preserveAspectRatio={variant === "arrow" ? "xMidYMid meet" : "none"} aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {paths.map(path => <path d={path} key={path} vectorEffect="non-scaling-stroke" />)}
    </svg>
  );
}
