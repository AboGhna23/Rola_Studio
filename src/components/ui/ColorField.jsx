import React, { useState, useEffect } from "react";

export default function ColorField({
  label,
  value,
  onChange,
  className = "",
  wrapStyle,
  title
}) {
  const normalized = (value || "#000000").toUpperCase();
  const [draftHex, setDraftHex] = useState(normalized);

  useEffect(() => {
    setDraftHex(normalized);
  }, [normalized]);

  const handleHexChange = (e) => {
    const raw = e.target.value;
    setDraftHex(raw);
    if (/^#[0-9A-Fa-f]{6}$/.test(raw.trim())) {
      onChange(raw.trim().toUpperCase());
    }
  };

  const content = (
    <div className="color-input-wrap" style={wrapStyle} title={title}>
      <input
        type="color"
        value={normalized}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
      />
      <input
        type="text"
        value={draftHex}
        onChange={handleHexChange}
        onBlur={() => setDraftHex(normalized)}
        dir="ltr"
      />
    </div>
  );

  if (!label) {
    return content;
  }

  return (
    <div className={`color-field ${className}`.trim()}>
      <label>{label}</label>
      {content}
    </div>
  );
}
