import { StyleSheet, Platform } from 'react-native';
import { Colors, Typography, Layout } from './theme';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Layout.paddingContainer,
  },
  scrollContent: {
    padding: Layout.paddingContainer,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 16,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusCard,
    padding: Layout.paddingContainer,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    elevation: 1,
  },
  formSectionTitle: {
    fontSize: 11,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 12,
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
    fontSize: 11,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    padding: 10,
    fontSize: 13,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeCol: {
    flex: 1,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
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
    backgroundColor: '#051D5C',
    paddingVertical: 13,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  btnSubmitDisabled: {
    backgroundColor: '#6D83BA',
  },
  buttonText: {
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightBold,
    fontSize: Typography.subtitleSize,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeightBold,
    fontSize: 13,
  },
  historyLabel: {
    fontSize: 10,
    fontWeight: Typography.fontWeightBold,
    color: '#64748B',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: Layout.borderRadiusCard,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusCard,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
  },
  borderApproved: {
    borderLeftColor: '#051D5C',
  },
  borderRejected: {
    borderLeftColor: '#DC2626',
  },
  borderPending: {
    borderLeftColor: '#F2B705',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  historyDate: {
    fontSize: 12,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
    fontVariant: ['tabular-nums'],
  },
  badgeApproved: {
    backgroundColor: 'rgba(5, 29, 92, 0.08)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeRejected: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgePending: {
    backgroundColor: 'rgba(242, 183, 5, 0.18)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeTextApproved: {
    fontSize: 9,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
  },
  badgeTextRejected: {
    fontSize: 9,
    fontWeight: Typography.fontWeightBold,
    color: '#DC2626',
  },
  badgeTextPending: {
    fontSize: 9,
    fontWeight: Typography.fontWeightBold,
    color: '#92400E',
  },
  historyReason: {
    fontSize: 12,
    color: '#3F3F46',
    lineHeight: 17,
  },
});

export default styles;