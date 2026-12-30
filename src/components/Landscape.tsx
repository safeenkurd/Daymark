import { memo } from "react";

// Seeded variation keeps the treeline still across renders.
function forest(seed: number, depth: number) {
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return Array.from({ length: 230 }, (_, i) => {
    const x = i * 7;
    const edge = Math.abs(x - 800) / 800;
    const y =
      940 +
      depth * 80 -
      edge ** 2 * 310 +
      35 * Math.sin(x / 114 + depth) +
      random() * 28;
    const height = (36 + random() ** 3 * 100) * (1 + depth * 0.65);
    return (
      <use
        key={i}
        href="#pine"
        transform={`translate(${x} ${y}) scale(${height / 110} ${height / 100})`}
      />
    );
  });
}

export const Landscape = memo(function Landscape() {
  return (
    <svg
      className="landscape"
      aria-hidden="true"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#80b7ee" />
          <stop offset=".32" stopColor="#c6dff7" />
          <stop offset=".53" stopColor="#ffe6cf" />
          <stop offset=".68" stopColor="#ffbf91" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#ffebbc" />
          <stop offset="1" stopColor="#ffe2b4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ridge" x2="0" y2="1">
          <stop stopColor="#748fc2" />
          <stop offset=".65" stopColor="#c9d2eb" />
        </linearGradient>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stopColor="#ffe1c4" />
          <stop offset=".36" stopColor="#a8c7ea" />
          <stop offset="1" stopColor="#5080b6" />
        </linearGradient>
        <path
          id="pine"
          d="M0 -100l-4 18 2 -1 -6 14 4 -2 -8 16 7 -3 -10 16 7 -2 -11 16 10 -3 -13 18 11 -4 -14 17 22 -4v14h6V-5L23 0 12 -15l8 2 -12 -17 9 4 -10 -17 7 2 -9 -16 6 2 -7 -15 4 2 -6 -16 2 2Z"
        />
        <path
          id="bird"
          d="M-16 -4Q-6 -5 0 2Q3 -6 15 -9Q4 -4 1 6Q-7 -2 -16 -4"
        />
        <filter id="grain">
          <feTurbulence
            baseFrequency=".52"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#sky)" d="M0 0h1600v1000H0z" />
      <circle fill="url(#light)" cx="270" cy="407" r="290" />
      <circle fill="#fffbe3" cx="270" cy="407" r="77" />
      <g fill="#fff4ea" opacity=".72">
        <path d="M0 262q46 -9 85 15q51 -4 87 19l128 11H0ZM1160 354l180 -23q40 -30 99 -21 53 -55 161 -54v85ZM0 424l176 -8 220 17H0ZM1070 205l201 -19 106 7Z" />
      </g>
      <g fill="#354e79">
        <use href="#bird" transform="translate(1210 281) rotate(-8)" />
        <use href="#bird" transform="translate(1262 249) scale(.75)" />
        <use href="#bird" transform="translate(1290 291) scale(.6)" />
        <use href="#bird" transform="translate(1161 254) scale(.56)" />
      </g>
      <path
        fill="#d4b9bf"
        d="M0 510l87 -29 102 42 95 -27 38 10 103 -70 62 36 304 129 329 -134 45 8 105 -66 87 64 48 -15 196 81v250H0Z"
      />
      <path
        fill="url(#ridge)"
        d="M0 408l92 38 45 41 72 27 24 23 48 8 72 42 121 -60 272 80 245 -28 107 -53 79 22 50 -30 25 -2 79 -47 53 10 71 -59 40 -7 105 -52v453H0Z"
      />
      <path
        fill="#678ac0"
        d="M0 520Q77 535 158 583T338 641L553 714H1044L1280 592L1410 557L1600 467V801H0Z"
      />
      <path
        fill="#416da6"
        d="M0 552Q154 670 283 693L466 765H1154Q1412 672 1600 521V800H0Z"
      />
      <path fill="url(#lake)" d="M0 764h1600v236H0z" />
      <path
        fill="#fff3dd"
        opacity=".68"
        d="M272 779h348l-231 5zm41 28h110l-71 4zm130 22h195l-141 3zm630 -33h255l-136 4z"
      />
      <g fill="#335989">{forest(271, 0)}</g>
      <path fill="#335989" d="M0 689L516 886L1120 913L1600 660V1000H0Z" />
      <g fill="#163961">{forest(678, 1)}</g>
      <path
        fill="#163961"
        d="M0 736L395 925L708 1000H0ZM1600 736L1260 882L861 1000H1600Z"
      />
      <g fill="#10294b">
        <use href="#pine" transform="translate(45 993) scale(4.5)" />
        <use href="#pine" transform="translate(150 1022) scale(3.2)" />
        <use href="#pine" transform="translate(1500 1016) scale(4.8)" />
        <use href="#pine" transform="translate(1390 1010) scale(3.3)" />
      </g>
      <path filter="url(#grain)" opacity=".09" d="M0 0h1600v1000H0z" />
    </svg>
  );
});
