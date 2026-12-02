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
    marginTop: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    padding: 10,
    fontSize: Typography.subtitleSize,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    backgroundColor: Colors.surface,
    marginBottom: 10,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    marginTop: 15,
  },
  submitButtonText: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
  },
  userCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  userName: {
    fontSize: Typography.subtitleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  userRoleBadge: {
    backgroundColor: Colors.bgInfoLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.borderRadiusBadge,
  },
  userRoleText: {
    fontSize: Typography.captionSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textInfo,
  },
  userDetailText: {
    fontSize: Typography.bodySize,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
});

export default styles;