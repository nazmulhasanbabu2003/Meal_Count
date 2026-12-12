export interface ThemeColors {
  light: Record<string, string>;
  dark: Record<string, string>;
}

export interface ThemePreset {
  name: string;
  label: string;
  color: string; // preview swatch color
  colors: ThemeColors;
}

export const themePresets: ThemePreset[] = [
  {
    name: 'neutral',
    label: 'Neutral',
    color: '#737373',
    colors: {
      light: {
        '--primary': 'oklch(0.205 0 0)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.708 0 0)',
        '--sidebar-primary': 'oklch(0.205 0 0)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.922 0 0)',
        '--primary-foreground': 'oklch(0.205 0 0)',
        '--ring': 'oklch(0.556 0 0)',
        '--sidebar-primary': 'oklch(0.488 0.243 264.376)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
    },
  },
  {
    name: 'blue',
    label: 'Blue',
    color: '#3b82f6',
    colors: {
      light: {
        '--primary': 'oklch(0.546 0.245 262.881)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.546 0.245 262.881)',
        '--sidebar-primary': 'oklch(0.546 0.245 262.881)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.623 0.214 259.815)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.623 0.214 259.815)',
        '--sidebar-primary': 'oklch(0.623 0.214 259.815)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
    },
  },
  {
    name: 'green',
    label: 'Green',
    color: '#22c55e',
    colors: {
      light: {
        '--primary': 'oklch(0.596 0.145 163.225)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.596 0.145 163.225)',
        '--sidebar-primary': 'oklch(0.596 0.145 163.225)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.696 0.17 162.48)',
        '--primary-foreground': 'oklch(0.145 0 0)',
        '--ring': 'oklch(0.696 0.17 162.48)',
        '--sidebar-primary': 'oklch(0.696 0.17 162.48)',
        '--sidebar-primary-foreground': 'oklch(0.145 0 0)',
      },
    },
  },
  {
    name: 'violet',
    label: 'Violet',
    color: '#8b5cf6',
    colors: {
      light: {
        '--primary': 'oklch(0.541 0.281 293.009)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.541 0.281 293.009)',
        '--sidebar-primary': 'oklch(0.541 0.281 293.009)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.627 0.265 292.717)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.627 0.265 292.717)',
        '--sidebar-primary': 'oklch(0.627 0.265 292.717)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
    },
  },
  {
    name: 'rose',
    label: 'Rose',
    color: '#f43f5e',
    colors: {
      light: {
        '--primary': 'oklch(0.577 0.245 27.325)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.577 0.245 27.325)',
        '--sidebar-primary': 'oklch(0.577 0.245 27.325)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.704 0.191 22.216)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.704 0.191 22.216)',
        '--sidebar-primary': 'oklch(0.704 0.191 22.216)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
    },
  },
  {
    name: 'orange',
    label: 'Orange',
    color: '#f97316',
    colors: {
      light: {
        '--primary': 'oklch(0.637 0.202 60.942)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.637 0.202 60.942)',
        '--sidebar-primary': 'oklch(0.637 0.202 60.942)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.702 0.183 56.629)',
        '--primary-foreground': 'oklch(0.145 0 0)',
        '--ring': 'oklch(0.702 0.183 56.629)',
        '--sidebar-primary': 'oklch(0.702 0.183 56.629)',
        '--sidebar-primary-foreground': 'oklch(0.145 0 0)',
      },
    },
  },
  {
    name: 'amber',
    label: 'Amber',
    color: '#f59e0b',
    colors: {
      light: {
        '--primary': 'oklch(0.654 0.163 75.164)',
        '--primary-foreground': 'oklch(0.145 0 0)',
        '--ring': 'oklch(0.654 0.163 75.164)',
        '--sidebar-primary': 'oklch(0.654 0.163 75.164)',
        '--sidebar-primary-foreground': 'oklch(0.145 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.748 0.151 73.238)',
        '--primary-foreground': 'oklch(0.145 0 0)',
        '--ring': 'oklch(0.748 0.151 73.238)',
        '--sidebar-primary': 'oklch(0.748 0.151 73.238)',
        '--sidebar-primary-foreground': 'oklch(0.145 0 0)',
      },
    },
  },
  {
    name: 'teal',
    label: 'Teal',
    color: '#14b8a6',
    colors: {
      light: {
        '--primary': 'oklch(0.627 0.134 182.503)',
        '--primary-foreground': 'oklch(0.985 0 0)',
        '--ring': 'oklch(0.627 0.134 182.503)',
        '--sidebar-primary': 'oklch(0.627 0.134 182.503)',
        '--sidebar-primary-foreground': 'oklch(0.985 0 0)',
      },
      dark: {
        '--primary': 'oklch(0.704 0.14 182.503)',
        '--primary-foreground': 'oklch(0.145 0 0)',
        '--ring': 'oklch(0.704 0.14 182.503)',
        '--sidebar-primary': 'oklch(0.704 0.14 182.503)',
        '--sidebar-primary-foreground': 'oklch(0.145 0 0)',
      },
    },
  },
];

export function getThemePreset(name: string): ThemePreset {
  return themePresets.find((t) => t.name === name) || themePresets[0];
}

export function applyThemeColors(themeName: string, isDark: boolean) {
  const preset = getThemePreset(themeName);
  const colors = isDark ? preset.colors.dark : preset.colors.light;
  const root = document.documentElement;

  for (const [key, value] of Object.entries(colors)) {
    root.style.setProperty(key, value);
  }
}
