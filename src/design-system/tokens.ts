// Generated from tokens.json. Run npm run tokens.
export const tokens = {
  "name": "CubiRubik Design System",
  "version": "1.0.0",
  "color": {
    "light": {
      "page": "#f5f5f7",
      "surface": "#ffffff",
      "elevated": "#ffffff",
      "subtle": "#eeeef0",
      "ink": "#1d1d1f",
      "muted": "#59595f",
      "border": "#d2d2d7",
      "controlBorder": "#76767e",
      "accent": "#0066cc",
      "accentHover": "#0055aa",
      "onAccent": "#ffffff",
      "link": "#005ebd",
      "selected": "#e8f2ff",
      "success": "#176535",
      "successSurface": "#e9f6ec",
      "error": "#ad2024",
      "errorSurface": "#fff0f0",
      "warning": "#7a4a00",
      "warningSurface": "#fff5df",
      "info": "#005ebd",
      "infoSurface": "#e8f2ff",
      "focus": "#0066cc",
      "disabled": "#68686e",
      "disabledSurface": "#e8e8ed",
      "scrim": "#00000066",
      "viewerHalo": "#e5e5e5",
      "viewerBackground": "#f5f5f5"
    },
    "dark": {
      "page": "#101012",
      "surface": "#1c1c1e",
      "elevated": "#242426",
      "subtle": "#2c2c2e",
      "ink": "#f5f5f7",
      "muted": "#b6b6bf",
      "border": "#444449",
      "controlBorder": "#92929b",
      "accent": "#0066cc",
      "accentHover": "#0055aa",
      "onAccent": "#ffffff",
      "link": "#7cb7ff",
      "selected": "#172e49",
      "success": "#8fdda5",
      "successSurface": "#142c1d",
      "error": "#ffacae",
      "errorSurface": "#3c1a20",
      "warning": "#ffd084",
      "warningSurface": "#352813",
      "info": "#7cb7ff",
      "infoSurface": "#172e49",
      "focus": "#8ac0ff",
      "disabled": "#b0b0b8",
      "disabledSurface": "#303034",
      "scrim": "#00000099",
      "viewerHalo": "#343434",
      "viewerBackground": "#151515"
    }
  },
  "cube": {
    "colors": {
      "white": "#f8faf7",
      "yellow": "#ffd500",
      "red": "#d92c35",
      "orange": "#ff7a16",
      "blue": "#005acb",
      "green": "#009e60"
    },
    "frame": "#171c1c",
    "symbolLight": "#ffffff",
    "symbolDark": "#111111",
    "empty": "#e8e8ed",
    "emptyInk": "#1d1d1f",
    "light": "#ffffff"
  },
  "typography": {
    "family": "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif",
    "mono": "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
    "scale": {
      "caption": {
        "size": "0.75rem",
        "line": "1rem",
        "weight": 500
      },
      "footnote": {
        "size": "0.8125rem",
        "line": "1.5rem",
        "weight": 400
      },
      "subheadline": {
        "size": "0.875rem",
        "line": "1.5rem",
        "weight": 400
      },
      "body": {
        "size": "1rem",
        "line": "1.5rem",
        "weight": 400
      },
      "headline": {
        "size": "1.0625rem",
        "line": "1.5rem",
        "weight": 600
      },
      "title3": {
        "size": "clamp(1.125rem, 1rem + 0.3vw, 1.25rem)",
        "line": "1.5rem",
        "weight": 600
      },
      "title2": {
        "size": "clamp(1.375rem, 1.1rem + 0.5vw, 1.5rem)",
        "line": "2rem",
        "weight": 600
      },
      "title1": {
        "size": "clamp(1.5rem, 1.1rem + 1vw, 2rem)",
        "line": "2.5rem",
        "weight": 600
      },
      "display": {
        "size": "clamp(2rem, 1rem + 3vw, 3rem)",
        "line": "1.15",
        "weight": 700
      }
    }
  },
  "space": {
    "0": 0,
    "1": 8,
    "2": 16,
    "3": 24,
    "4": 32,
    "5": 40,
    "6": 48,
    "8": 64,
    "10": 80,
    "12": 96
  },
  "radius": {
    "small": 8,
    "medium": 16,
    "large": 24,
    "pill": 999
  },
  "border": {
    "hairline": 1,
    "strong": 2,
    "focus": 3
  },
  "shadow": {
    "small": "0 2px 8px #00000008",
    "medium": "0 8px 32px #00000012",
    "large": "0 24px 80px #00000033"
  },
  "motion": {
    "duration": {
      "fast": 160,
      "medium": 320,
      "slow": 480,
      "reduced": 0
    },
    "easing": {
      "standard": [
        0.2,
        0,
        0,
        1
      ],
      "gentle": [
        0.4,
        0,
        0.2,
        1
      ]
    }
  },
  "layout": {
    "columns": 12,
    "gutter": 16,
    "maxWidth": 1520,
    "minWidth": 320,
    "desktop": 1024
  },
  "size": {
    "control": 48,
    "compactControl": 40,
    "icon": 24,
    "swatch": 24,
    "face": 184,
    "dialog": 640,
    "progress": 8
  },
  "opacity": {
    "decorative": 0.6
  },
  "zIndex": {
    "panel": 10,
    "tooltip": 20,
    "modal": 30
  }
} as const
