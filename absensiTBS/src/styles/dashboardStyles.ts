import { StyleSheet } from 'react-native';
import { Colors, Shadows } from './theme';

const dashboardStyles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  paddingContainer: {
    padding: 16,
  },
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    ...Shadows.header,
  },
  heroSub: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  heroTitle: {
    color: Colors.textWhite,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  heroDesc: {
    color: Colors.infoBg,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 14,
  },
  heroBtn: {
    backgroundColor: Colors.secondary,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  heroBtnText: {
    color: Colors.textWhite,
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  menuIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  arrowIcon: {
    fontSize: 20,
    color: Colors.textMuted,
    fontWeight: 'bold',
  },
});

export default dashboardStyles;