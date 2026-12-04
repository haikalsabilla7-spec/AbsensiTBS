import { StyleSheet, Platform } from 'react-native';

const daftarAbsensiStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 16,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#051D5C',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#09090B',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    fontSize: 12,
    color: '#09090B',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loader: {
    marginTop: 24,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 3,
  },
  borderValid: {
    borderLeftColor: '#051D5C',
  },
  borderOut: {
    borderLeftColor: '#F2B705',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#051D5C',
  },
  userSub: {
    fontSize: 11,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  radiusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  bgValid: {
    backgroundColor: 'rgba(5, 29, 92, 0.08)',
  },
  bgOut: {
    backgroundColor: 'rgba(242, 183, 5, 0.2)',
  },
  radiusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  textValid: {
    color: '#051D5C',
  },
  textOut: {
    color: '#92400E',
  },
  timeBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 10,
  },
  timeCol: {
    flex: 1,
  },
  timeDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
  },
  timeLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  timeValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#09090B',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  photoLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#051D5C',
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 'auto',
  },
  mapLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6D83BA',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5, 29, 92, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    width: '100%',
  },
  previewImage: {
    width: '100%',
    height: 360,
    borderRadius: 6,
  },
  closeModalBtn: {
    marginTop: 12,
    backgroundColor: '#051D5C',
    paddingVertical: 11,
    borderRadius: 6,
    alignItems: 'center',
  },
  closeModalText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});

export default daftarAbsensiStyles; 