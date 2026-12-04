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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 14,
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
  addBtn: {
    backgroundColor: '#051D5C',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addBtnText: {
    fontSize: 11,
    fontWeight: Typography.fontWeightBold,
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: Layout.paddingContainer,
    paddingBottom: 32,
  },
  loader: {
    marginTop: 24,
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
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
  },
  userInfo: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    padding: 10,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  inputLast: {
    marginBottom: 12,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    backgroundColor: Colors.surface,
    marginBottom: 10,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
  },
  roleOption: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  roleOptionActive: {
    borderColor: '#051D5C',
    backgroundColor: 'rgba(5, 29, 92, 0.08)',
  },
  roleOptionText: {
    fontSize: 9,
    fontWeight: Typography.fontWeightBold,
    color: '#64748B',
  },
  roleOptionTextActive: {
    color: '#051D5C',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: Layout.borderRadiusButton,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: Typography.fontWeightBold,
    color: '#64748B',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#051D5C',
    paddingVertical: 11,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeightBold,
    fontSize: 12,
  },
  userCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  userName: {
    fontSize: 13,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
  },
  userRoleBadge: {
    backgroundColor: 'rgba(109, 131, 186, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  userRoleText: {
    fontSize: 9,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
  },
  userDetailText: {
    fontSize: 11,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 29, 92, 0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: Typography.fontWeightBold,
    color: '#051D5C',
    marginBottom: 14,
  },
});

export default styles;