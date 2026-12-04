import { StyleSheet, Platform } from 'react-native';

const riwayatPekerjaanStyles = StyleSheet.create({
  container: {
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
  filterSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 8,
    fontSize: 12,
    color: '#09090B',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  tabBtnActive: {
    borderColor: '#051D5C',
    backgroundColor: '#051D5C',
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  loader: {
    marginTop: 24,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyIcon: {
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  cardItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 3.5,
  },
  borderCompleted: {
    borderLeftColor: '#051D5C',
  },
  borderProgress: {
    borderLeftColor: '#F2B705',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  userCol: {
    flex: 1,
    paddingRight: 8,
  },
  teknisiName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#051D5C',
  },
  createdDate: {
    fontSize: 10,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  bgCompleted: {
    backgroundColor: 'rgba(5, 29, 92, 0.08)',
  },
  bgProgress: {
    backgroundColor: 'rgba(242, 183, 5, 0.18)',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  textCompleted: {
    color: '#051D5C',
  },
  textProgress: {
    color: '#92400E',
  },
  workDesc: {
    fontSize: 12,
    color: '#09090B',
    lineHeight: 18,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  photoLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#051D5C',
  },
  noPhotoText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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

export default riwayatPekerjaanStyles;