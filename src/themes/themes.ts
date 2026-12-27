export type ThemeId =
  | 'porcelain'
  | 'obsidian'
  | 'matcha'
  | 'terracotta'
  | 'aurora'
  | 'ink';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  metaThemeColor: string;
  swatches: [string, string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'porcelain',
    name: 'Porcelain',
    subtitle: 'Warm alabaster & cobalt',
    isDark: false,
    metaThemeColor: '#FAF8F4',
    swatches: ['#FAF8F4', '#1C2230', '#2563EB', '#DCE7FD'],
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    subtitle: 'Slate-noir & sky indigo',
    isDark: true,
    metaThemeColor: '#0F141D',
    swatches: ['#0F141D', '#EEF2F7', '#60A5FA', '#1E3251'],
  },
  {
    id: 'matcha',
    name: 'Matcha Paper',
    subtitle: 'Botanical cream & sage',
    isDark: false,
    metaThemeColor: '#F3F6EE',
    swatches: ['#F3F6EE', '#1F2F24', '#2F7A52', '#D8EAD9'],
  },
  {
    id: 'terracotta',
    name: 'Terracotta',
    subtitle: 'Sunset sand & burnt clay',
    isDark: false,
    metaThemeColor: '#FBF3EC',
    swatches: ['#FBF3EC', '#2F1F1A', '#C95424', '#F8DFCE'],
  },
  {
    id: 'aurora',
    name: 'Aurora Glass',
    subtitle: 'Twilight glass & mint',
    isDark: true,
    metaThemeColor: '#12112B',
    swatches: ['#18173A', '#6D4AFF', '#F5F3FF', '#5EEAD4'],
  },
  {
    id: 'ink',
    name: 'Ink High-Contrast',
    subtitle: 'Editorial B&W accessible',
    isDark: false,
    metaThemeColor: '#FFFFFF',
    swatches: ['#FFFFFF', '#000000', '#0044CC', '#E5E7EB'],
  },
];

export function isDarkTheme(themeId: ThemeId): boolean {
  return THEMES.find((t) => t.id === themeId)?.isDark ?? false;
}

export function getToggleTargetTheme(
  current: ThemeId,
  lastLightTheme: ThemeId,
  lastDarkTheme: ThemeId,
): ThemeId {
  if (isDarkTheme(current)) {
    return isDarkTheme(lastLightTheme) ? 'porcelain' : lastLightTheme;
  }
  return isDarkTheme(lastDarkTheme) ? lastDarkTheme : 'obsidian';
}

export function applyThemeWithTransition(
  themeId: ThemeId,
  origin?: { x: number; y: number },
  reducedMotion = false,
): void {
  const root = document.documentElement;
  const meta = THEMES.find((t) => t.id === themeId) ?? THEMES[0];

  const apply = () => {
    root.setAttribute('data-theme', themeId);
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (metaTag) metaTag.setAttribute('content', meta.metaThemeColor);
  };

  if (
    reducedMotion ||
    !origin ||
    typeof document.startViewTransition !== 'function'
  ) {
    apply();
    return;
  }

  const maxRadius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  root.style.setProperty('--wipe-x', `${origin.x}px`);
  root.style.setProperty('--wipe-y', `${origin.y}px`);
  root.style.setProperty('--wipe-r', `${maxRadius}px`);

  try {
    const transition = document.startViewTransition(() => {
      apply();
    });
    void transition.ready.catch(() => {});
  } catch {
    apply();
  }
}
