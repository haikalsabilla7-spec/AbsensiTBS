// 1. Colors Token (Lengkap dengan textLight & Alias bg*/text*)
export const Colors = {
  // Primary & Secondary Brand
  primary: '#1F4E79',
  primaryDark: '#133554',
  secondary: '#0D6EFD',
  accent: '#38BDF8',
  
  // Surfaces & Backgrounds
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  cardBg: '#FFFFFF',
  
  // Text Colors
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textWhite: '#FFFFFF',
  textLight: '#FFFFFF',     // <--- INI DIA YANG DIBUTUHKAN PENGAJUANLEMBURSTYLES

  // Status Colors (Standar & Alias Naming)
  success: '#10B981',
  successBg: '#ECFDF5',
  bgSuccessLight: '#ECFDF5',
  textSuccess: '#10B981',

  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  bgWarningLight: '#FEF3C7',
  textWarning: '#F59E0B',

  danger: '#EF4444',
  dangerBg: '#FEF2F2',
  bgDangerLight: '#FEF2F2',
  textDanger: '#EF4444',

  info: '#0284C7',
  infoBg: '#E0F2FE',
  bgInfoLight: '#E0F2FE',
  textInfo: '#0284C7',

  // Borders
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
};

// 2. Typography Token
export const Typography = {
  titleSize: 18,
  headerSize: 20,
  subtitleSize: 14,
  bodySize: 14,
  captionSize: 12,
  textSizeSmall: 11,
  textSizeMedium: 14,
  textSizeLarge: 18,
  fontWeightBold: '700' as '700',
  fontWeightMedium: '500' as '500',
  fontWeightRegular: '400' as '400',
};

// 3. Layout Token
export const Layout = {
  paddingContainer: 16,
  marginContainer: 16,
  borderRadiusCard: 14,
  borderRadiusButton: 10,
  borderRadiusBadge: 8,
  borderRadiusPill: 20,
  gapSmall: 8,
  gapMedium: 12,
  gapLarge: 16,
};

// 4. Shadows Token
export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    shadowColor: '#1F4E79',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
};