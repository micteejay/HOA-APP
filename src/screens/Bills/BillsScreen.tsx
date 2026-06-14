import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  FileText,
  Search,
  Tag,
  User
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ASSETS = {
  iconHome: "https://www.figma.com/api/mcp/asset/c690287a-b597-48c6-9da2-cc1993044cf2",
  iconBills: "https://www.figma.com/api/mcp/asset/9c380c92-9be0-42c1-9c4d-a82496a94e34",
  iconLaws: "https://www.figma.com/api/mcp/asset/532e0d2a-a147-48d3-a9ee-4f7f7b95dfb1",
  iconSessions: "https://www.figma.com/api/mcp/asset/121f8c0a-92eb-429b-93e6-f68c50dca262",
  iconFeedback: "https://www.figma.com/api/mcp/asset/7f90a07e-f41f-4a47-97a7-0f9ec0357165",
};

const T = {
  bg: "#EAEAEA",
  white: "#FFFFFF",
  dark: "#212121",
  grey: "#666666",
  greyMid: "#888888",
  greyBorder: "#B2B2B2",
  greyTabActive: "#8B8B8B",
  navBorder: "#F3F4F6",
  fontSemiBold: "Sora_600SemiBold",
  fontRegular: "Sora_400Regular",
  cardRadius: 10.56,
  tabRadius: 5,
};

interface Bill {
  id: string;
  title: string;
  status: string;
  sponsor: string;
  date: string;
  category: string;
  summary: string;
  desc: string;
}

const BILLS_DATA: Bill[] = [
  {
    id: 'HB-024',
    title: 'Healthcare Reform Bill',
    status: 'First Reading',
    sponsor: 'Hon. Adewale Ogundimu',
    date: '15 Mar 2026',
    category: 'Health',
    summary: 'A bill to reform the state healthcare system by expanding coverage, improving rural access, and establishing new minimum standards for public health facilities across Ekiti State.',
    desc: 'A bill to reform the state healthcare system by expanding coverage, improving rural access, and ...'
  },
  {
    id: 'HB-025',
    title: 'Education Funding Amendment Bill',
    status: 'Second Reading',
    sponsor: 'Hon. Adewale Ogundimu',
    date: '15 Mar 2026',
    category: 'Education',
    summary: 'An amendment bill to increase the education fund allocation to 26% of the state budget, in line with modern education standards and school facility upgrades.',
    desc: 'An amendment bill to increase the education fund allocation to 26% of the state budget, in line...'
  },
  {
    id: 'HB-026',
    title: 'Agricultural Development Bill',
    status: 'Committee Review',
    sponsor: 'Hon. Adewale Ogundimu',
    date: '15 Mar 2026',
    category: 'Agriculture',
    summary: 'A bill to establish the Ekiti Agricultural Development Fund and create structured support systems, including grain reserves and equipment leasing, for local cooperative farmers.',
    desc: 'A bill to establish the Ekiti Agricultural Development Fund and create structured...'
  },
  {
    id: 'HB-027',
    title: 'Digital Economy Promotion Bill',
    status: 'Third Reading',
    sponsor: 'Hon. Adewale Ogundimu',
    date: '20 Mar 2026',
    category: 'Technology',
    summary: 'A bill to promote digital technology hubs, provide tax credits for hardware startups, and implement coding bootcamps across state-owned higher institutions.',
    desc: 'A bill to promote digital technology hubs, provide tax credits for startups...'
  },
  {
    id: 'HB-028',
    title: 'Clean Energy Transition Bill',
    status: 'Passed',
    sponsor: 'Hon. Adewale Ogundimu',
    date: '10 May 2026',
    category: 'Environment',
    summary: 'A legislative act outlining state incentives for switching commercial factories to solar power, installing public electric vehicle chargers, and reducing carbon emissions.',
    desc: 'Outlines financial incentives for transitioning operations to clean power sources...'
  }
];

const BILL_FILTERS = ['All', 'First Reading', 'Second Reading', 'Third Reading', 'Committee Review', 'Passed'];
const STATUS_STEPS = ["Introduced", "First Reading", "Second Reading", "Committee Review", "Third Reading", "Passed"];

interface BillsScreenProps {
  navTab: string;
  setNavTab: (tabName: string) => void;
  setPrefilledBillId: (billId: string | null) => void;
}

export default function BillsScreen({ navTab, setNavTab, setPrefilledBillId }: BillsScreenProps) {
  const [billFilter, setBillFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const filteredBills = BILLS_DATA.filter(bill => {
    const matchesSearch = bill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bill.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = billFilter === 'All' || bill.status === billFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />

      {selectedBill ? (
        <BillDetailView
          bill={selectedBill}
          onBack={() => setSelectedBill(null)}
          setNavTab={setNavTab}
          setPrefilledBillId={setPrefilledBillId}
        />
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            {/* Header Title */}
            <Text style={styles.screenTitle}>Bills Library</Text>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search bills..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity style={styles.searchButton} activeOpacity={0.8}>
                <Search color="#FFF" size={20} />
              </TouchableOpacity>
            </View>

            {/* Sub-filters scroll row */}
            <View style={styles.subFilterScrollWrapper}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subFilterScroll}>
                {BILL_FILTERS.map((filter) => (
                  <TouchableOpacity
                    key={filter}
                    style={[styles.subFilterBtn, billFilter === filter && styles.activeSubFilterBtn]}
                    onPress={() => setBillFilter(filter)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.subFilterText, billFilter === filter && styles.activeSubFilterText]}>
                      {filter}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Bills list */}
            {filteredBills.length > 0 ? (
              filteredBills.map((bill) => (
                <TouchableOpacity
                  key={bill.id}
                  style={styles.billDetailCard}
                  onPress={() => setSelectedBill(bill)}
                  activeOpacity={0.95}
                >
                  <View style={styles.billCardHeader}>
                    <View style={[
                      styles.billBadge,
                      bill.status === 'Passed' ? { borderColor: '#4CAF50' } : bill.status === 'First Reading' ? { borderColor: T.greyBorder } : { borderColor: '#FF9800' }
                    ]}>
                      <Text style={[
                        styles.billBadgeText,
                        bill.status === 'Passed' ? { color: '#4CAF50' } : bill.status === 'First Reading' ? { color: T.grey } : { color: '#FF9800' }
                      ]}>
                        • {bill.status}
                      </Text>
                    </View>
                    <Text style={styles.billIdText}>{bill.id}</Text>
                  </View>

                  <Text style={styles.billDetailTitle}>{bill.title}</Text>
                  <Text style={styles.billDetailMeta}>{bill.sponsor} • {bill.date}</Text>
                  <Text style={styles.billDetailDesc} numberOfLines={2}>{bill.summary}</Text>

                  <View style={styles.billCardFooter}>
                    <TouchableOpacity
                      style={styles.actionButtonPrimary}
                      onPress={() => setSelectedBill(bill)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.actionButtonText}>View Detail</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyContainer}>
                <AlertCircle color="#999" size={40} />
                <Text style={styles.emptyText}>No bills match your criteria.</Text>
              </View>
            )}
            <View style={{ height: 100 }} />
          </ScrollView>
        </View>
      )}

      {/* Bottom Navigation Bar */}
      <BottomNav active={navTab} onPress={setNavTab} />
    </SafeAreaView>
  );
}

// ─── Bill Detail View ────────────────────────────────────────────────────────
interface BillDetailViewProps {
  bill: Bill;
  onBack: () => void;
  setNavTab: (tabName: string) => void;
  setPrefilledBillId: (billId: string | null) => void;
}

function BillDetailView({ bill, onBack, setNavTab, setPrefilledBillId }: BillDetailViewProps) {
  return (
    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      {/* Back Button / Title */}
      <TouchableOpacity style={styles.backButtonContainer} onPress={onBack} activeOpacity={0.7}>
        <ArrowLeft color={T.dark} size={20} />
        <Text style={styles.backButtonText}>Bills</Text>
      </TouchableOpacity>

      {/* Detail Badge Pill */}
      <View style={styles.detailBadgeRow}>
        <View style={styles.detailBadge}>
          <Text style={styles.detailBadgeText}>• {bill.status}</Text>
        </View>
      </View>

      {/* Bill Title & ID */}
      <Text style={styles.detailTitle}>{bill.title}</Text>
      <Text style={styles.detailId}>{bill.id}</Text>

      {/* Metadata Card */}
      <View style={styles.detailSectionCard}>
        <View style={styles.metaRow}>
          <View style={styles.metaIconCol}>
            <User color={T.grey} size={20} />
          </View>
          <View style={styles.metaRowContent}>
            <Text style={styles.metaRowLabel}>Sponsor</Text>
            <Text style={styles.metaRowValue}>{bill.sponsor}</Text>
          </View>
        </View>

        <View style={styles.metaDivider} />

        <View style={styles.metaRow}>
          <View style={styles.metaIconCol}>
            <Calendar color={T.grey} size={20} />
          </View>
          <View style={styles.metaRowContent}>
            <Text style={styles.metaRowLabel}>Date Introduced</Text>
            <Text style={styles.metaRowValue}>{bill.date}</Text>
          </View>
        </View>

        <View style={styles.metaDivider} />

        <View style={styles.metaRow}>
          <View style={styles.metaIconCol}>
            <Tag color={T.grey} size={20} />
          </View>
          <View style={styles.metaRowContent}>
            <Text style={styles.metaRowLabel}>Category</Text>
            <Text style={styles.metaRowValue}>{bill.category}</Text>
          </View>
        </View>
      </View>

      {/* Summary Section */}
      <View style={styles.detailSectionCard}>
        <Text style={styles.sectionHeaderTitle}>Summary</Text>
        <Text style={styles.sectionBodyText}>{bill.summary}</Text>
      </View>

      {/* Status History Section */}
      <View style={styles.detailSectionCard}>
        <Text style={styles.sectionHeaderTitle}>Status History</Text>
        <BillStatusHistory currentStatus={bill.status} />
      </View>

      {/* Full Bill Text (PDF) */}
      <View style={styles.detailSectionCard}>
        <View style={styles.pdfCardContent}>
          <FileText color={T.dark} size={36} strokeWidth={1.5} style={{ marginBottom: 10 }} />
          <Text style={styles.pdfTitle}>Full Bill Text (PDF)</Text>
          <TouchableOpacity style={styles.pdfDownloadBtn} activeOpacity={0.8}>
            <Text style={styles.pdfDownloadBtnText}>Download PDF</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Submit Feedback Link */}
      <TouchableOpacity
        style={styles.feedbackLinkRow}
        onPress={() => {
          setPrefilledBillId(bill.id);
          setNavTab('feedback');
        }}
        activeOpacity={0.7}
      >
        <Text style={styles.feedbackLinkText}>Submit Feedback on this Bill</Text>
        <ArrowRight color={T.dark} size={18} />
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── Status History Timeline ──────────────────────────────────────────────────
function BillStatusHistory({ currentStatus }: { currentStatus: string }) {
  const currentIndex = STATUS_STEPS.indexOf(currentStatus);

  return (
    <View style={styles.timelineContainer}>
      {STATUS_STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isPending = index > currentIndex;

        return (
          <View key={step} style={styles.timelineRow}>
            {/* Left timeline path */}
            <View style={styles.timelineIndicator}>
              <View style={[
                styles.timelineCircle,
                isCompleted && styles.timelineCircleCompleted,
                isCurrent && styles.timelineCircleCurrent,
                isPending && styles.timelineCirclePending,
              ]}>
                {isCompleted && <Text style={styles.completedCheck}>✓</Text>}
                {isCurrent && <View style={styles.currentDot} />}
              </View>
              {index < STATUS_STEPS.length - 1 && (
                <View style={[
                  styles.timelineLine,
                  index < currentIndex ? styles.timelineLineCompleted : styles.timelineLinePending
                ]} />
              )}
            </View>

            {/* Status Text */}
            <View style={styles.timelineContent}>
              <Text style={[
                styles.timelineText,
                isCompleted && styles.timelineTextCompleted,
                isCurrent && styles.timelineTextCurrent,
                isPending && styles.timelineTextPending,
              ]}>
                {step}{isCurrent ? " — Current" : ""}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Bottom Navigation ────────────────────────────────────────────────────────
function BottomNav({ active, onPress }: { active: string; onPress: (tab: string) => void }) {
  const NAV_ITEMS = [
    { key: "home", label: "Home", icon: ASSETS.iconHome },
    { key: "bills", label: "Bills", icon: ASSETS.iconBills },
    { key: "laws", label: "Laws", icon: ASSETS.iconLaws },
    { key: "sessions", label: "Sessions", icon: ASSETS.iconSessions },
    { key: "feedback", label: "Feedback", icon: ASSETS.iconFeedback },
  ];

  return (
    <View style={styles.navWrap}>
      <View style={styles.navInner}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === active;
          return (
            <TouchableOpacity
              key={item.key}
              style={styles.navBtn}
              onPress={() => onPress(item.key)}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: item.icon }}
                style={[styles.navIcon, { opacity: isActive ? 1 : 0.45 }]}
                resizeMode="contain"
              />
              <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.homeBar} />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.bg,
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  screenTitle: {
    fontSize: 22,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginLeft: 5,
    marginTop: 24,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: T.white,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: T.greyBorder,
    overflow: 'hidden',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 15,
    height: 46,
    fontSize: 14,
    fontFamily: T.fontRegular,
    color: T.dark,
  },
  searchButton: {
    backgroundColor: T.greyTabActive,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subFilterScrollWrapper: {
    marginBottom: 15,
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  subFilterScroll: {
    flexDirection: 'row',
    overflow: 'visible',
  },
  subFilterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: T.white,
    borderWidth: 0.5,
    borderColor: T.greyBorder,
    marginRight: 8,
  },
  activeSubFilterBtn: {
    backgroundColor: T.greyTabActive,
    borderColor: T.greyBorder,
  },
  subFilterText: {
    fontSize: 12,
    fontFamily: T.fontRegular,
    color: T.grey,
  },
  activeSubFilterText: {
    color: T.white,
    fontFamily: T.fontSemiBold,
  },

  // Library Cards
  billDetailCard: {
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    marginBottom: 15,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  billCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  billBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: T.greyBorder,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  billBadgeText: {
    fontSize: 11,
    fontFamily: T.fontRegular,
    color: T.grey,
  },
  billIdText: {
    fontSize: 12,
    color: T.greyMid,
    fontFamily: T.fontSemiBold,
  },
  billDetailTitle: {
    fontSize: 15,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 4,
  },
  billDetailMeta: {
    fontSize: 11.5,
    color: T.grey,
    fontFamily: T.fontRegular,
    marginBottom: 8,
  },
  billDetailDesc: {
    fontSize: 13,
    color: T.grey,
    fontFamily: T.fontRegular,
    lineHeight: 18,
    marginBottom: 15,
  },
  billCardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  actionButtonPrimary: {
    backgroundColor: T.dark,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  actionButtonText: {
    color: T.white,
    fontSize: 12,
    fontFamily: T.fontSemiBold,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    color: T.grey,
    fontFamily: T.fontRegular,
    fontSize: 14,
  },

  // Bill Details Screen
  backButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 18,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  detailBadgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  detailBadge: {
    borderWidth: 1,
    borderColor: T.greyBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  detailBadgeText: {
    fontSize: 11.5,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  detailTitle: {
    fontSize: 22,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    lineHeight: 28,
    marginBottom: 6,
  },
  detailId: {
    fontSize: 13,
    fontFamily: T.fontRegular,
    color: T.greyMid,
    marginBottom: 18,
  },
  detailSectionCard: {
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    marginBottom: 15,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  metaIconCol: {
    width: 32,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  metaRowContent: {
    flex: 1,
  },
  metaRowLabel: {
    fontSize: 11,
    fontFamily: T.fontRegular,
    color: T.greyMid,
    marginBottom: 2,
  },
  metaRowValue: {
    fontSize: 13.5,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  metaDivider: {
    height: 0.5,
    backgroundColor: '#EAEAEA',
    marginVertical: 4,
  },
  sectionHeaderTitle: {
    fontSize: 14.5,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 10,
  },
  sectionBodyText: {
    fontSize: 13,
    fontFamily: T.fontRegular,
    color: T.grey,
    lineHeight: 20,
  },

  // Timeline
  timelineContainer: {
    paddingVertical: 8,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 46,
  },
  timelineIndicator: {
    alignItems: 'center',
    width: 20,
    marginRight: 12,
  },
  timelineCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    zIndex: 1,
  },
  timelineCircleCompleted: {
    borderColor: T.dark,
    backgroundColor: T.dark,
  },
  timelineCircleCurrent: {
    borderColor: T.dark,
    backgroundColor: '#FFF',
  },
  currentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.dark,
  },
  timelineCirclePending: {
    borderColor: '#CCCCCC',
    backgroundColor: '#FFF',
  },
  completedCheck: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#CCCCCC',
    position: 'absolute',
    top: 14,
    bottom: -14,
  },
  timelineLineCompleted: {
    backgroundColor: T.dark,
  },
  timelineLinePending: {
    backgroundColor: '#CCCCCC',
  },
  timelineContent: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingBottom: 22,
  },
  timelineText: {
    fontSize: 12.5,
    fontFamily: T.fontRegular,
    color: T.grey,
  },
  timelineTextCurrent: {
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  timelineTextCompleted: {
    color: T.dark,
  },
  timelineTextPending: {
    color: '#999999',
  },

  // PDF Download Action
  pdfCardContent: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  pdfTitle: {
    fontSize: 14,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 12,
  },
  pdfDownloadBtn: {
    backgroundColor: T.dark,
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 24,
    width: '80%',
    alignItems: 'center',
  },
  pdfDownloadBtnText: {
    color: T.white,
    fontSize: 13,
    fontFamily: T.fontSemiBold,
  },

  // Feedback Link
  feedbackLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
    marginTop: 5,
    marginBottom: 20,
  },
  feedbackLinkText: {
    fontSize: 13.5,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },

  // Bottom Navigation Styles
  navWrap: {
    backgroundColor: T.white,
    borderTopWidth: 1.3,
    borderTopColor: T.navBorder,
  },
  navInner: {
    flexDirection: "row",
    height: 58.95,
  },
  navBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4.16,
    gap: 2.08,
  },
  navIcon: {
    width: 20.8,
    height: 20.8,
  },
  navLabel: {
    fontFamily: T.fontRegular,
    fontSize: 9.36,
    color: T.greyMid,
  },
  navLabelActive: {
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  homeBar: {
    alignSelf: "center",
    width: 139.34,
    height: 5.2,
    borderRadius: 999,
    backgroundColor: T.dark,
    marginBottom: 8.32,
    marginTop: 4.16,
  },
});
