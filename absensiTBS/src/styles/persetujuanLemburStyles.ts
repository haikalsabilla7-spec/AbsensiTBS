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
    color: Colors.textPrimary,
    marginBottom: 15,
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
  label: {
    fontSize: Typography.bodySize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    padding: 10,
    fontSize: Typography.subtitleSize,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  btnApprove: {
    flex: 1,
    backgroundColor: Colors.success,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
  },
  btnReject: {
    flex: 1,
    backgroundColor: Colors.danger,
    paddingVertical: 10,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
  },
  btnSubmit: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    marginTop: 10,
  },
  btnText: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
  },
  statusBadgePending: {
    backgroundColor: Colors.bgWarningLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusBadge,
  },
  statusBadgeApproved: {
    backgroundColor: Colors.bgSuccessLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusBadge,
  },
  statusBadgeRejected: {
    backgroundColor: Colors.bgDangerLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusBadge,
  },
  textPending: { color: Colors.textWarning, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },
  textApproved: { color: Colors.textSuccess, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },
  textRejected: { color: Colors.textDanger, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },
});

export default styles;