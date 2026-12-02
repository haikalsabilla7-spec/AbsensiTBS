import { StyleSheet } from 'react-native';
import { Colors, Typography, Layout } from './theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Layout.paddingContainer,
  },
  title: {
    fontSize: Typography.titleSize,
    fontWeight: Typography.fontWeightBold,
    marginBottom: 12,
    color: Colors.textPrimary,
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusCard,
    padding: 10,
    marginBottom: 15,
    fontSize: Typography.subtitleSize,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusCard,
    padding: Layout.paddingContainer,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: 8,
  },
  userName: {
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
    color: Colors.textPrimary,
  },
  nipText: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  dateBadge: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: 4,
  },
  statusBadgeGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusBadge,
  },
  bgSuccess: { backgroundColor: Colors.bgSuccessLight },
  bgWarning: { backgroundColor: Colors.bgWarningLight },
  bgDanger: { backgroundColor: Colors.bgDangerLight },
  bgInfo: { backgroundColor: Colors.bgInfoLight },

  statusTextDark: { fontSize: Typography.captionSize, fontWeight: Typography.fontWeightBold, color: Colors.textSuccess },
  statusTextWarning: { fontSize: Typography.captionSize, fontWeight: Typography.fontWeightBold, color: Colors.textWarning },
  statusTextDanger: { fontSize: Typography.captionSize, fontWeight: Typography.fontWeightBold, color: Colors.textDanger },
  statusTextInfo: { fontSize: Typography.captionSize, fontWeight: Typography.fontWeightBold, color: Colors.textInfo },

  detailRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeBox: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  labelIn: {
    fontSize: Typography.bodySize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.success,
    marginBottom: 4,
  },
  labelOut: {
    fontSize: Typography.bodySize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.danger,
    marginBottom: 4,
  },
  timeText: {
    fontSize: Typography.subtitleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  thumbImage: {
    width: 90,
    height: 90,
    borderRadius: Layout.borderRadiusButton,
    marginBottom: 4,
  },
  zoomHint: {
    fontSize: Typography.captionSize,
    color: Colors.primary,
    textAlign: 'center',
    marginBottom: 6,
  },
  noPhotoBox: {
    width: 90,
    height: 90,
    backgroundColor: Colors.borderLight,
    borderRadius: Layout.borderRadiusButton,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  noPhotoText: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    fontStyle: 'italic',
  },
  mapBtn: {
    backgroundColor: Colors.bgInfoLight,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Layout.borderRadiusBadge,
    marginTop: 4,
  },
  mapBtnText: {
    fontSize: Typography.captionSize,
    color: Colors.primary,
    fontWeight: Typography.fontWeightBold,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    marginTop: 30,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  modalImage: {
    width: '100%',
    height: '70%',
    borderRadius: Layout.borderRadiusCard,
  },
  closeBtn: {
    marginTop: 20,
    backgroundColor: Colors.danger,
    paddingHorizontal: 25,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusButton,
  },
  closeBtnText: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeightBold,
  },
});

export default styles;