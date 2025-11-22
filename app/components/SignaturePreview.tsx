import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  name: string;
  fontFamily: string;
  fontLabel: string;
  fontSize: number;
  color: string;
  italic: boolean;
  padding: number;
  background: string; // 'transparent' or color hex
};

function measureTextWidth(
  text: string,
  font: string,
  fontSize: number,
  fontStyle: string
): number {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * fontSize * 0.6;
  ctx.font = `${fontStyle} ${fontSize}px ${font}`;
  const metrics = ctx.measureText(text);
  const width = metrics.width;
  return Math.max(width, 1);
}

const SignaturePreview = forwardRef<SVGSVGElement, Props>(function SignaturePreview(
  { name, fontFamily, fontLabel, fontSize, color, italic, padding, background },
  ref
) {
  const fontStyle = italic ? "italic" : "normal";
  const [size, setSize] = useState({ w: 1, h: 1 });
  const localRef = useRef<SVGSVGElement | null>(null);

  // compute dynamic size based on text
  useEffect(() => {
    const w = measureTextWidth(name || " ", fontFamily, fontSize, fontStyle);
    const ascentApprox = fontSize * 0.8;
    const descentApprox = fontSize * 0.3;
    const lineHeight = ascentApprox + descentApprox;
    const width = Math.ceil(w + padding * 2);
    const height = Math.ceil(lineHeight + padding * 2);
    setSize({ w: Math.max(width, 2), h: Math.max(height, 2) });
  }, [name, fontFamily, fontSize, fontStyle, padding]);

  // baseline computation
  const baselineY = useMemo(() => {
    const baseline = padding + fontSize * 0.8;
    return Math.min(size.h - padding, Math.max(padding, baseline));
  }, [size.h, padding, fontSize]);

  // Allow parent to access ref
  useEffect(() => {
    if (!ref) return;
    if (typeof ref === "function") {
      ref(localRef.current);
    } else {
      (ref as React.MutableRefObject<SVGSVGElement | null>).current = localRef.current;
    }
  }, [ref]);

  return (
    <svg
      ref={localRef}
      xmlns="http://www.w3.org/2000/svg"
      width={size.w}
      height={size.h}
      viewBox={`0 0 ${size.w} ${size.h}`}
      role="img"
      aria-label={`Signature ${name}`}
      style={{
        display: "block",
        maxWidth: "100%",
        height: "auto",
        background: background
      }}
    >
      <defs>
        <filter id="soften" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.25" />
        </filter>
      </defs>
      <g filter="url(#soften)">
        <text
          x={padding}
          y={baselineY}
          fill={color}
          fontFamily={fontFamily}
          fontSize={fontSize}
          fontStyle={fontStyle}
          textRendering="geometricPrecision"
        >
          {name}
        </text>
      </g>
      {/* subtle underline flourish */}
      <path
        d={`M ${padding} ${baselineY + 6}
            C ${size.w * 0.35} ${baselineY + 12},
              ${size.w * 0.65} ${baselineY - 2},
              ${size.w - padding} ${baselineY + 6}`}
        stroke={color}
        strokeOpacity="0.6"
        fill="none"
        strokeWidth={Math.max(1, Math.round(fontSize / 24))}
        strokeLinecap="round"
      />
      <title>
        Signature g?n?r?e: {name} ? {fontLabel}
      </title>
    </svg>
  );
});

export default SignaturePreview;

