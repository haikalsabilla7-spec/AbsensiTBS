import { StyleSheet } from 'react-native';
import { Colors, Shadows } from './theme';

const berandaStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  paddingContainer: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Shadows.header,
  },
  welcomeText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roleText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: Colors.dangerBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  logoutText: {
    color: Colors.danger,
    fontWeight: '700',
    fontSize: 12,
  },
});

export default berandaStyles;