import React, { useState, useRef, useEffect, useMemo } from "react";

/**
 * مكون القائمة المنسدلة التفاعلية لاستوديو رولا (Rola Custom Select)
 */
export default function CustomSelect({
  value,
  onChange,
  options,
  groups,
  isFontSelect = false,
  title,
  style
}) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const menuRef = useRef(null);

  const flatOptions = useMemo(() => {
    if (Array.isArray(groups)) {
      const list = [];
      groups.forEach((g) => {
        if (g && Array.isArray(g.options)) {
          g.options.forEach((opt) => list.push(opt));
        }
      });
      return list;
    }
    return Array.isArray(options) ? options : [];
  }, [options, groups]);

  const selectedOption = useMemo(() => {
    return (
      flatOptions.find((o) => String(o.value) === String(value)) ||
      flatOptions[0] || { value: "", label: "" }
    );
  }, [flatOptions, value]);

  const stepOption = (delta) => {
    if (flatOptions.length === 0) return;
    const curIdx = flatOptions.findIndex((o) => String(o.value) === String(value));
    let nextIdx = (curIdx === -1 ? 0 : curIdx) + delta;
    if (nextIdx < 0) nextIdx = flatOptions.length - 1;
    if (nextIdx >= flatOptions.length) nextIdx = 0;
    const nextOpt = flatOptions[nextIdx];
    if (nextOpt && String(nextOpt.value) !== String(value)) {
      onChange(nextOpt.value);
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  useEffect(() => {
    if (open && menuRef.current) {
      const activeEl = menuRef.current.querySelector(".rola-dropbox-option.active");
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [open, value]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      stepOption(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      stepOption(-1);
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen((o) => !o);
    }
  };

  const renderOptionRow = (opt) => {
    const isActive = String(opt.value) === String(value);
    return (
      <div
        key={opt.value}
        className={`rola-dropbox-option${isActive ? " active" : ""}`}
        onClick={() => {
          if (!isActive) onChange(opt.value);
          setOpen(false);
        }}
      >
        <span
          style={
            isFontSelect
              ? { fontFamily: `"${opt.value}", var(--ui-font)`, fontSize: "14.5px" }
              : undefined
          }
        >
          {opt.label}
        </span>
        <span className="opt-check">✓</span>
      </div>
    );
  };

  return (
    <div
      ref={wrapperRef}
      className={`rola-dropbox-wrapper${open ? " open" : ""}`}
      title={title}
      style={style}
    >
      <div className="rola-dropbox-control">
        <button
          type="button"
          className="rola-dropbox-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={handleKeyDown}
        >
          <span
            className="rola-dropbox-label"
            style={
              isFontSelect && selectedOption
                ? { fontFamily: `"${selectedOption.value}", var(--ui-font)` }
                : undefined
            }
          >
            {selectedOption ? selectedOption.label : ""}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            className="rola-dropbox-chevron"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        <div className="rola-dropbox-steppers">
          <button
            type="button"
            className="rola-step-arrow"
            title="الخيار السابق (سهم لأعلى)"
            onClick={(e) => {
              e.stopPropagation();
              stepOption(-1);
            }}
          >
            ▲
          </button>
          <button
            type="button"
            className="rola-step-arrow"
            title="الخيار التالي (سهم لأسفل)"
            onClick={(e) => {
              e.stopPropagation();
              stepOption(1);
            }}
          >
            ▼
          </button>
        </div>
      </div>

      {open && (
        <div ref={menuRef} className="rola-dropbox-menu" role="listbox">
          {Array.isArray(groups)
            ? groups
                .filter((g) => g && Array.isArray(g.options) && g.options.length > 0)
                .map((grp) => (
                  <React.Fragment key={grp.label}>
                    <div className="rola-dropbox-group-label">{grp.label}</div>
                    {grp.options.map((opt) => renderOptionRow(opt))}
                  </React.Fragment>
                ))
            : flatOptions.map((opt) => renderOptionRow(opt))}
        </div>
      )}
    </div>
  );
}
