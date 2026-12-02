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
    marginBottom: 12,
  },
  
  // Filter & Search Section
  filterSection: {
    marginBottom: 15,
  },
  searchInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Layout.borderRadiusButton,
    padding: 10,
    fontSize: Typography.subtitleSize,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  filterTabContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Layout.borderRadiusButton,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTabText: {
    fontSize: Typography.captionSize,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textSecondary,
  },
  filterTabTextActive: {
    color: Colors.textLight,
    fontWeight: Typography.fontWeightBold,
  },

  // Card List Item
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
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: 8,
  },
  userName: {
    fontSize: Typography.subtitleSize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  nipText: {
    fontSize: Typography.captionSize,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Layout.borderRadiusBadge,
  },
  badgePending: { backgroundColor: Colors.bgWarningLight },
  badgeApproved: { backgroundColor: Colors.bgSuccessLight },
  badgeRejected: { backgroundColor: Colors.bgDangerLight },
  
  textPending: { color: Colors.textWarning, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },
  textApproved: { color: Colors.textSuccess, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },
  textRejected: { color: Colors.textDanger, fontWeight: Typography.fontWeightBold, fontSize: Typography.captionSize },

  // Detail Info Box
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: Typography.bodySize,
    color: Colors.textSecondary,
  },
  value: {
    fontSize: Typography.bodySize,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  reasonBox: {
    backgroundColor: Colors.background,
    padding: 10,
    borderRadius: Layout.borderRadiusButton,
    marginTop: 6,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  reasonText: {
    fontSize: Typography.bodySize,
    color: Colors.textPrimary,
    fontStyle: 'italic',
  },
  
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    marginTop: 30,
  },
});

export default styles;