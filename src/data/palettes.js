export const PALETTE_LIST = [
  {
    id: "rola-sky-royal",
    label: "سماوي رولا الملكي",
    swatches: ["#EAF3FF", "#142857", "#3D6596", "#38BDF8"],
    colors: {
      bg: "#EAF3FF",
      topCard: "#142857",
      bottomCard: "#3D6596",
      quoteText: "#F5FAFF",
      bodyText: "#F5FAFF",
      logo: "#1A3673",
      highlight: "#38BDF8"
    }
  },
  {
    id: "rola-cloud-minimal",
    label: "سحاب رولا الصافي",
    swatches: ["#F4F9FF", "#12264F", "#E3EFFC", "#0284C7"],
    colors: {
      bg: "#F4F9FF",
      topCard: "#F4F9FF",
      bottomCard: "#E3EFFC",
      quoteText: "#12264F",
      bodyText: "#12264F",
      logo: "#12264F",
      highlight: "#0284C7"
    }
  },
  {
    id: "rola-celestial-night",
    label: "ليلي رولا السماوي",
    swatches: ["#091428", "#132850", "#ECF4FF", "#38BDF8"],
    colors: {
      bg: "#091428",
      topCard: "#132850",
      bottomCard: "#ECF4FF",
      quoteText: "#F4F9FF",
      bodyText: "#0E2042",
      logo: "#7DD3FC",
      highlight: "#38BDF8"
    }
  },
  {
    id: "navy-slate",
    label: 'كحلي "ليس لشيء"',
    swatches: ["#F2EFE9", "#1F2F42", "#4A5D73", "#E5A93C"],
    colors: {
      bg: "#2F4159",
      topCard: "#2F4159",
      bottomCard: "#4A5D73",
      quoteText: "#F6F9FB",
      bodyText: "#F6F9FB",
      logo: "#F6F9FB",
      highlight: "#E5A93C"
    }
  },
  {
    id: "emerald-sage",
    label: "زمردي كلاسيكي",
    swatches: ["#F5F1E8", "#023222", "#5C7265", "#D4AF37"],
    colors: {
      bg: "#F5F1E8",
      topCard: "#023222",
      bottomCard: "#5C7265",
      quoteText: "#F5F1E8",
      bodyText: "#F5F1E8",
      logo: "#157A4E",
      highlight: "#D4AF37"
    }
  },
  {
    id: "deep-olive",
    label: "زيتوني دافئ",
    swatches: ["#F4F2EC", "#1B2A1E", "#6B7766", "#D8A243"],
    colors: {
      bg: "#F4F2EC",
      topCard: "#1B2A1E",
      bottomCard: "#6B7766",
      quoteText: "#F4F2EC",
      bodyText: "#F4F2EC",
      logo: "#2D4C34",
      highlight: "#D8A243"
    }
  },
  {
    id: "burgundy-sand",
    label: "عنابي كلاسيكي",
    swatches: ["#F6F1EB", "#3B141A", "#7A5458", "#EAA55D"],
    colors: {
      bg: "#F6F1EB",
      topCard: "#3B141A",
      bottomCard: "#7A5458",
      quoteText: "#F6F1EB",
      bodyText: "#F6F1EB",
      logo: "#5C1D27",
      highlight: "#EAA55D"
    }
  },
  {
    id: "charcoal-stone",
    label: "فحمي عصري",
    swatches: ["#F3F1ED", "#181B1A", "#575E5B", "#38BDF8"],
    colors: {
      bg: "#F3F1ED",
      topCard: "#181B1A",
      bottomCard: "#575E5B",
      quoteText: "#F3F1ED",
      bodyText: "#F3F1ED",
      logo: "#181B1A",
      highlight: "#38BDF8"
    }
  },
  {
    id: "paper-ink",
    label: "ورق كتاب وحبر أسود",
    swatches: ["#FFFFFF", "#F9F6F0", "#0F0F0F", "#991B1B"],
    colors: {
      bg: "#FFFFFF",
      topCard: "#FFFFFF",
      bottomCard: "#F7F4EE",
      quoteText: "#0F0F0F",
      bodyText: "#0F0F0F",
      logo: "#0F0F0F",
      highlight: "#991B1B"
    }
  },
  {
    id: "parchment-balagha",
    label: "مخطوطة البلاغة",
    swatches: ["#F6F3EE", "#233452", "#EDE8DF", "#882226"],
    colors: {
      bg: "#F6F3EE",
      topCard: "#F6F3EE",
      bottomCard: "#EDE8DF",
      quoteText: "#233452",
      bodyText: "#233452",
      logo: "#233452",
      highlight: "#882226"
    }
  },
  {
    id: "parchment-shawqi",
    label: "مخطوطة الشوقيات",
    swatches: ["#F5EEDB", "#1E1F24", "#EBE2CD", "#9B2226"],
    colors: {
      bg: "#F5EEDB",
      topCard: "#F5EEDB",
      bottomCard: "#EBE2CD",
      quoteText: "#1E1F24",
      bodyText: "#1E1F24",
      logo: "#1E1F24",
      highlight: "#9B2226"
    }
  }
];

export const COLOR_PALETTES = Object.fromEntries(
  PALETTE_LIST.map((p) => [p.id, p.colors])
);

export function getDefaultPaletteForTemplate(templateId) {
  const tpl = String(templateId || "4");
  if (tpl === "1") return "navy-slate";
  if (tpl === "5") return "paper-ink";
  if (tpl === "6") return "parchment-balagha";
  if (tpl === "7") return "rola-cloud-minimal";
  if (tpl === "8") return "parchment-shawqi";
  return "rola-sky-royal";
}
