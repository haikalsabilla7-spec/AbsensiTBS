import { StyleSheet } from 'react-native';
import { Colors, Typography, Layout } from './theme';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Layout.paddingContainer,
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
  title: {
    fontSize: Typography.titleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: Typography.bodySize,
    color: Colors.textSecondary,
    marginBottom: 15,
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
  menuButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  bgWarning: {
    backgroundColor: Colors.warning,
  },
  btnSubmit: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
  },
  btnText: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
  },
});

export default styles;