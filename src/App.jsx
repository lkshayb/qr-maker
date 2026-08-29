import { useState, useRef, useEffect } from "react";
import QRCode from "qrcode";

export default function QRCodeGenerator() {
  const [input, setInput] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!url || !canvasRef.current) return;
    QRCode.toCanvas(canvasRef.current, url, {
      width: 220,
      margin: 1,
      color: { dark: "#1F1B16", light: "#FBF9F3" },
    }).catch(() => setError("Couldn't generate a code for that URL"));
  }, [url]);

  function normalize(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[\w-]+(\.[\w-]+)+.*$/.test(trimmed)) return `https://${trimmed}`;
    return null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const normalized = normalize(input);
    if (!normalized) {
      setError("Enter a valid URL, like example.com/page");
      setUrl("");
      return;
    }
    setError("");
    setUrl(normalized);
  }

  function handleDownload() {
    if (!canvasRef.current) return;
    const host = url.replace(/^https?:\/\//, "").split("/")[0];
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = `qr-${host}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#F5F1E7]">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <p className="text-xs tracking-[0.25em] uppercase font-mono text-[#8A8371]">
            Link to code
          </p>
          <h1 className="text-3xl mt-1 text-[#1F1B16] font-serif">
            QR generator
          </h1>
        </div>

        <div className="relative overflow-hidden bg-white border border-[#E4DFD1] rounded shadow-sm">
          {/* Stamp */}

          {/* Input section */}
          <form onSubmit={handleSubmit} className="p-6 pb-5">
            <label
              htmlFor="url-input"
              className="block text-[11px] font-mono uppercase tracking-wider mb-2 text-[#8A8371]"
            >
              Destination URL
            </label>
            <div className="flex gap-2">
              <input
                id="url-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="example.com/product/42"
                className="flex-1 px-3 py-2 font-mono text-sm outline-none bg-[#FBF9F3] border border-[#E4DFD1] rounded-sm text-[#1F1B16] focus:border-[#1F1B16]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-mono bg-[#1F1B16] text-[#F5F1E7] rounded-sm hover:opacity-90"
              >
                Generate
              </button>
            </div>
            {error && (
              <p className="text-xs font-mono mt-2 text-[#B4462E]">{error}</p>
            )}
          </form>

          <div className="relative h-px">
            <div className="absolute left-0 right-0 border-t-[1.5px] border-dashed border-[#E4DFD1]" />
          </div>

          {/* QR stub */}
          <div className="p-6 pt-5 flex flex-col items-center">
            <div
              className={`p-3 flex items-center justify-center w-[220px] h-[220px] bg-[#FBF9F3] rounded-sm ${
                url ? "border border-[#E4DFD1]" : "border border-dashed border-[#E4DFD1]"
              }`}
            >
              <canvas ref={canvasRef} className={url ? "block" : "hidden"} />
              {!url && (
                <span className="font-mono text-xs px-4 text-center text-[#C9C2AE]">
                  Your code will appear here
                </span>
              )}
            </div>
            {url && (
              <>
                <p className="font-mono text-xs mt-3 text-center break-all px-2 text-[#8A8371]">
                  {url}
                </p>
                <button
                  onClick={handleDownload}
                  className="mt-4 px-4 py-2 text-sm font-mono bg-transparent text-[#1F1B16] border border-[#1F1B16] rounded-sm hover:bg-[#1F1B16] hover:text-[#F5F1E7] transition-colors"
                >
                  Download PNG
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
