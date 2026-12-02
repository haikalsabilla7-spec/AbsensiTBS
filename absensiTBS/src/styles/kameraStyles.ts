import { StyleSheet } from 'react-native';
import { Colors, Layout, Typography, Shadows } from './theme';

const kameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Layout.paddingContainer,
    gap: Layout.gapMedium,
  },
  
  // Header Info Card
  headerCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusCard,
    padding: Layout.paddingContainer,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  headerTitle: {
    fontSize: Typography.titleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    marginTop: 2,
  },

  // Viewfinder Camera Container
  cameraCard: {
    height: 380,
    borderRadius: Layout.borderRadiusCard,
    overflow: 'hidden',
    backgroundColor: '#000000',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  cameraPreview: {
    width: '100%',
    height: '100%',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  // Overlay Tombol Shutter / Foto Ulang
  cameraControlsOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.secondary,
    ...Shadows.card,
  },
  captureBtnInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.secondary,
  },
  retakeBtn: {
    backgroundColor: Colors.bgWarningLight,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  retakeBtnText: {
    color: Colors.textWarning,
    fontSize: Typography.captionSize,
    fontWeight: Typography.fontWeightBold,
  },

  // Location / Geolocation Status Card
  locationCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusCard,
    padding: Layout.paddingContainer,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
    ...Shadows.card,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationTitle: {
    fontSize: Typography.subtitleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  gpsBadge: {
    backgroundColor: Colors.bgSuccessLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.borderRadiusBadge,
  },
  gpsBadgeText: {
    color: Colors.textSuccess,
    fontSize: 10,
    fontWeight: Typography.fontWeightBold,
  },
  locationCoords: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
  },
  locationAddress: {
    fontSize: Typography.captionSize,
    color: Colors.textMuted,
    lineHeight: 16,
  },

  // Bottom Dual Submit Action Buttons
  actionRow: {
    flexDirection: 'row',
    gap: Layout.gapMedium,
    marginTop: 8,
  },
  btnDatang: {
    flex: 1,
    backgroundColor: Colors.success,
    paddingVertical: 14,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  btnPulang: {
    flex: 1,
    backgroundColor: Colors.danger,
    paddingVertical: 14,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  btnText: {
    color: Colors.textWhite,
    fontSize: Typography.subtitleSize,
    fontWeight: Typography.fontWeightBold,
  },
  permissionText: {
    color: Colors.textPrimary,
    fontSize: Typography.bodySize,
    textAlign: 'center',
    marginBottom: 12,
  },
  permissionBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusButton,
  },
});

export default kameraStyles;