import "./globals.css";
import SignaturePreview from "./components/SignaturePreview";
import { useEffect, useRef, useState } from "react";

type FontOption = {
  label: string;
  css: string;
};

const FONT_OPTIONS: FontOption[] = [
  { label: "Great Vibes", css: "'Great Vibes', cursive" },
  { label: "Dancing Script", css: "'Dancing Script', cursive" },
  { label: "Allura", css: "'Allura', cursive" },
  { label: "Pacifico", css: "'Pacifico', cursive" }
];

export default function Page() {
  // Client component
  return <SignatureGenerator />;
}

function SignatureGenerator() {
  const [name, setName] = useState("Ouabas Hakima");
  const [font, setFont] = useState<FontOption>(FONT_OPTIONS[0]);
  const [fontSize, setFontSize] = useState(96);
  const [color, setColor] = useState("#ffffff");
  const [italic, setItalic] = useState(false);
  const [bgTransparent, setBgTransparent] = useState(true);
  const [padding, setPadding] = useState(24);
  const [scale, setScale] = useState(3); // for PNG export resolution

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Ensure we only render on client
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const downloadSVG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    const blob = new Blob([raw], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name.replace(/\\s+/g, "_").toLowerCase()}_signature.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadPNG = async () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const raw = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([raw], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    // Ensure fonts/css applied
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = url;
    });
    const w = img.width * scale;
    const h = img.height * scale;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.floor(w));
    canvas.height = Math.max(1, Math.floor(h));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (!bgTransparent) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const pngUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${name.replace(/\\s+/g, "_").toLowerCase()}_signature.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Signature ?lectronique</h1>
        <p className="subtitle">
          G?n?rateur de signature ?l?gante pour documents, emails ou profils.
        </p>
        <div className="grid">
          <div className="controls">
            <div style={{ gridColumn: "1 / -1" }}>
              <label>
                Nom ? signer
                <input
                  className="input"
                  type="text"
                  placeholder="Entrez le nom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            </div>
            <label>
              Police
              <select
                className="select"
                value={font.label}
                onChange={(e) =>
                  setFont(
                    FONT_OPTIONS.find((f) => f.label === e.target.value) ??
                      FONT_OPTIONS[0]
                  )
                }
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f.label} value={f.label}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Taille
              <input
                className="input"
                type="number"
                min={32}
                max={196}
                value={fontSize}
                onChange={(e) => setFontSize(parseInt(e.target.value || "0"))}
              />
            </label>
            <label>
              Couleur
              <input
                className="color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </label>
            <label>
              Marges (px)
              <input
                className="input"
                type="number"
                min={0}
                max={64}
                value={padding}
                onChange={(e) => setPadding(parseInt(e.target.value || "0"))}
              />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={italic}
                onChange={(e) => setItalic(e.target.checked)}
              />
              Italique
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="checkbox"
                checked={bgTransparent}
                onChange={(e) => setBgTransparent(e.target.checked)}
              />
              Fond transparent (PNG)
            </label>
            <label title="Facteur d'?chelle pour PNG export (r?solution)">
              ?chelle PNG
              <input
                className="input"
                type="number"
                min={1}
                max={6}
                value={scale}
                onChange={(e) => setScale(parseInt(e.target.value || "1"))}
              />
            </label>
            <div className="row" style={{ gridColumn: "1 / -1" }}>
              <button className="button" onClick={downloadPNG}>
                T?l?charger PNG
              </button>
              <button className="button secondary" onClick={downloadSVG}>
                T?l?charger SVG
              </button>
            </div>
            <p className="tip" style={{ gridColumn: "1 / -1" }}>
              Astuce: Le SVG est vectoriel (qualit? infinie). Le PNG permet un
              fond transparent pour l?int?gration aux documents.
            </p>
          </div>
          <div className="preview">
            <SignaturePreview
              ref={svgRef}
              name={name}
              fontFamily={font.css}
              fontLabel={font.label}
              fontSize={fontSize}
              color={color}
              italic={italic}
              padding={padding}
              background={bgTransparent ? "transparent" : "#ffffff"}
            />
          </div>
        </div>
        <div className="footer">
          <span className="font-badge">
            Police actuelle: {font.label} ? {fontSize}px
          </span>
          <span className="tip">
            Ce g?n?rateur ne remplace pas une signature qualifi?e au sens eIDAS.
          </span>
        </div>
      </div>
    </div>
  );
}

