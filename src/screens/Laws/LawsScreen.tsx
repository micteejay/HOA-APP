import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  StatusBar,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Bell, 
  AlertCircle, 
  ArrowLeft, 
  FileText, 
  Eye, 
  Download 
} from 'lucide-react-native';

const ASSETS = {
  iconHome:     "https://www.figma.com/api/mcp/asset/c690287a-b597-48c6-9da2-cc1993044cf2",
  iconBills:    "https://www.figma.com/api/mcp/asset/9c380c92-9be0-42c1-9c4d-a82496a94e34",
  iconLaws:     "https://www.figma.com/api/mcp/asset/532e0d2a-a147-48d3-a9ee-4f7f7b95dfb1",
  iconSessions: "https://www.figma.com/api/mcp/asset/121f8c0a-92eb-429b-93e6-f68c50dca262",
  iconFeedback: "https://www.figma.com/api/mcp/asset/7f90a07e-f41f-4a47-97a7-0f9ec0357165",
};

const T = {
  bg:           "#EAEAEA",
  white:        "#FFFFFF",
  dark:         "#212121",
  grey:         "#666666",
  greyMid:      "#888888",
  greyBorder:   "#B2B2B2",
  greyTabActive:"#8B8B8B",
  navBorder:    "#F3F4F6",
  fontSemiBold: "Sora_600SemiBold",
  fontRegular:  "Sora_400Regular",
  cardRadius:   10.56,
  tabRadius:    5,
};

interface Law {
  id: string;
  title: string;
  enactedDate: string;
  sector: string;
  desc: string;
  summary: string;
}

const LAWS_DATA: Law[] = [
  { 
    id: 'LAW-014', 
    title: 'Tax Reform Law 2026', 
    enactedDate: 'Enacted 28 Apr 2026', 
    sector: 'Finance',
    desc: 'A law to reform the state tax collection framework.',
    summary: 'A comprehensive framework to modernize tax collection processes, optimize audits, enforce compliance protocols, and establish online portal capabilities for all corporate tax filings across Ekiti State.'
  },
  { 
    id: 'LAW-015', 
    title: 'Public Health Amendment Law', 
    enactedDate: 'Enacted 12 May 2026', 
    sector: 'Health',
    desc: 'An amendment to existing public health statutes.',
    summary: 'Amends prior public health legislation to introduce standardized licensing rules for community health centers, expand emergency response procedures, and define minimum local health center guidelines.'
  },
  { 
    id: 'LAW-013', 
    title: 'Environmental Protection Law', 
    enactedDate: 'Enacted 10 Jan 2025', 
    sector: 'Environment',
    desc: 'A law establishing environmental protection standards.',
    summary: 'Sets clear standards for industrial waste disposal, introduces clean air thresholds, and outlines penalty fines for ecological violations in conservation zones.'
  },
  { 
    id: 'LAW-012', 
    title: 'Education Standards Law 2025', 
    enactedDate: 'Enacted 15 Nov 2025', 
    sector: 'Education',
    desc: 'A law setting minimum education quality standards.',
    summary: 'Codifies standardized curriculum milestones, outlines compulsory teacher training audits, and establishes funding mechanisms for special education services.'
  },
  { 
    id: 'LAW-011', 
    title: 'Rural Infrastructure Development Law', 
    enactedDate: 'Enacted 03 Sep 2025', 
    sector: 'Infrastructure',
    desc: 'A law to fund rural infrastructure projects.',
    summary: 'Approves state capital financing for road network expansions, clean water supply extensions, and solar grid installations in remote rural settlements.'
  }
];

const SECTOR_FILTERS = ['All', 'Finance', 'Health', 'Environment', 'Education', 'Infrastructure'];

// Colors mapping for badges
const SECTOR_COLORS: Record<string, { bg: string; text: string }> = {
  Finance:        { bg: '#FFF3E0', text: '#E65100' }, // Orange
  Health:         { bg: '#FFEBEE', text: '#C62828' }, // Red
  Environment:    { bg: '#E3F2FD', text: '#1565C0' }, // Blue
  Education:      { bg: '#E8F5E9', text: '#2E7D32' }, // Green
  Infrastructure: { bg: '#F3E5F5', text: '#6A1B9A' }, // Purple
  Default:        { bg: '#F5F5F5', text: '#616161' }
};

interface LawsScreenProps {
  navTab: string;
  setNavTab: (tabName: string) => void;
}

export default function LawsScreen({ navTab, setNavTab }: LawsScreenProps) {
  const [lawFilter, setLawFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLaw, setSelectedLaw] = useState<Law | null>(null);

  const filteredLaws = LAWS_DATA.filter(law => {
    const matchesSearch = law.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          law.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = lawFilter === 'All' || law.sector === lawFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />
      
      {selectedLaw ? (
        <LawDetailView 
          law={selectedLaw}
          onBack={() => setSelectedLaw(null)}
        />
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            {/* Page Title */}
            <Text style={styles.screenTitle}>Laws Library</Text>

            {/* Search Input Container */}
            <View style={styles.searchContainer}>
              <TextInput 
                style={styles.searchInput}
                placeholder="Search laws..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity style={styles.searchButton} activeOpacity={0.8}>
                <Search color="#FFF" size={20} />
              </TouchableOpacity>
            </View>

            {/* Horizontal Filter Tabs */}
            <View style={styles.subFilterScrollWrapper}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subFilterScroll}>
                {SECTOR_FILTERS.map((filter) => (
                  <TouchableOpacity
                    key={filter}
                    style={[styles.subFilterBtn, lawFilter === filter && styles.activeSubFilterBtn]}
                    onPress={() => setLawFilter(filter)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.subFilterText, lawFilter === filter && styles.activeSubFilterText]}>
                      {filter}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Laws List */}
            {filteredLaws.length > 0 ? (
              filteredLaws.map((law) => {
                const colors = SECTOR_COLORS[law.sector] || SECTOR_COLORS.Default;
                return (
                  <TouchableOpacity
                    key={law.id}
                    style={styles.lawDetailCard}
                    onPress={() => setSelectedLaw(law)}
                    activeOpacity={0.9}
                  >
                    {/* Left Seal Emblem */}
                    <View style={styles.lawDetailIconContainer}>
                      <View style={styles.emblemCircle}>
                        <View style={styles.emblemInner} />
                      </View>
                    </View>
                    
                    {/* Right Content */}
                    <View style={styles.lawDetailContent}>
                      <View style={styles.lawDetailHeader}>
                        <Text style={styles.lawDetailTitle} numberOfLines={1}>{law.title}</Text>
                        <Text style={[styles.lawIdText, { color: '#4CAF50' }]}>{law.id}</Text>
                      </View>
                      <Text style={styles.lawDetailDesc}>{law.desc}</Text>
                      
                      <View style={styles.lawDetailActionRow}>
                        <View style={[styles.sectorBadge, { backgroundColor: colors.bg }]}>
                          <Text style={[styles.sectorBadgeText, { color: colors.text }]}>{law.sector}</Text>
                        </View>
                        <Text style={styles.lawDetailDate}>{law.enactedDate}</Text>
                        <Text style={styles.viewLink}>View ›</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.emptyContainer}>
                <AlertCircle color="#999" size={40} />
                <Text style={styles.emptyText}>No laws match your search.</Text>
              </View>
            )}
            <View style={{ height: 100 }} />
          </ScrollView>
        </View>
      )}

      {/* Bottom Nav */}
      <BottomNav active={navTab} onPress={setNavTab} />
    </SafeAreaView>
  );
}

// ─── Law Detail View ────────────────────────────────────────────────────────
interface LawDetailViewProps {
  law: Law;
  onBack: () => void;
}

function LawDetailView({ law, onBack }: LawDetailViewProps) {
  const colors = SECTOR_COLORS[law.sector] || SECTOR_COLORS.Default;

  return (
    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      {/* Back Header Container */}
      <TouchableOpacity style={styles.backButtonContainer} onPress={onBack} activeOpacity={0.7}>
        <ArrowLeft color={T.dark} size={20} />
        <Text style={styles.backButtonText}>Laws</Text>
      </TouchableOpacity>

      {/* Seal Emblem & Sector Row */}
      <View style={styles.detailHeaderRow}>
        <View style={styles.emblemCircle}>
          <View style={styles.emblemInner} />
        </View>
        <View style={[styles.sectorBadge, { backgroundColor: colors.bg, marginLeft: 12 }]}>
          <Text style={[styles.sectorBadgeText, { color: colors.text }]}>{law.sector}</Text>
        </View>
      </View>

      {/* Title & Law ID */}
      <Text style={styles.detailTitle}>{law.title}</Text>
      <Text style={styles.detailId}>{law.id}</Text>

      {/* Summary Section */}
      <View style={styles.detailSectionCard}>
        <Text style={styles.sectionHeaderTitle}>Summary</Text>
        <Text style={styles.sectionBodyText}>{law.summary}</Text>
      </View>

      {/* PDF Card with Side-by-Side Action Buttons */}
      <View style={styles.detailSectionCard}>
        <View style={styles.pdfCardContent}>
          <FileText color={T.dark} size={36} strokeWidth={1.5} style={{ marginBottom: 10 }} />
          <Text style={styles.pdfTitle}>Full Law Text (PDF)</Text>
          <View style={styles.pdfBtnRow}>
            {/* View PDF */}
            <TouchableOpacity style={styles.viewPdfBtn} activeOpacity={0.85}>
              <Eye color={T.white} size={15} style={{ marginRight: 6 }} />
              <Text style={styles.viewPdfBtnText}>View PDF</Text>
            </TouchableOpacity>
            
            {/* Download */}
            <TouchableOpacity style={styles.downloadBtn} activeOpacity={0.8}>
              <Download color={T.dark} size={15} style={{ marginRight: 6 }} />
              <Text style={styles.downloadBtnText}>Download</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* In Force Notice Card */}
      <View style={styles.noticeCard}>
        <View style={styles.noticeIconWrap}>
          <View style={[styles.emblemCircle, { width: 30, height: 30, borderRadius: 15 }]}>
            <View style={[styles.emblemInner, { width: 20, height: 20, borderRadius: 10 }]} />
          </View>
        </View>
        <Text style={styles.noticeText}>
          This law is currently In Force. Laws cannot be deleted. If repealed in future, it will be marked with a reference to the repealing law.
        </Text>
      </View>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

// ─── Bottom Navigation ────────────────────────────────────────────────────────
function BottomNav({ active, onPress }: { active: string; onPress: (tab: string) => void }) {
  const NAV_ITEMS = [
    { key: "home",     label: "Home",     icon: ASSETS.iconHome },
    { key: "bills",    label: "Bills",    icon: ASSETS.iconBills },
    { key: "laws",     label: "Laws",     icon: ASSETS.iconLaws },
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

  // Cards
  lawDetailCard: {
    flexDirection: 'row',
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 15,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    alignItems: 'flex-start',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  lawDetailIconContainer: {
    marginRight: 12,
    justifyContent: 'center',
    paddingTop: 2,
  },
  emblemCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: T.white,
  },
  emblemInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFE082',
    opacity: 0.7,
  },
  lawDetailContent: {
    flex: 1,
  },
  lawDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  lawDetailTitle: {
    fontSize: 14.5,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    flex: 1,
    paddingRight: 10,
  },
  lawIdText: {
    fontSize: 12,
    fontFamily: T.fontSemiBold,
  },
  lawDetailDesc: {
    fontSize: 12.5,
    fontFamily: T.fontRegular,
    color: T.grey,
    lineHeight: 18,
    marginBottom: 10,
  },
  lawDetailActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectorBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  sectorBadgeText: {
    fontSize: 10,
    fontFamily: T.fontSemiBold,
  },
  lawDetailDate: {
    fontSize: 11.5,
    color: T.greyMid,
    fontFamily: T.fontRegular,
    marginLeft: 10,
  },
  viewLink: {
    marginLeft: 'auto',
    fontSize: 12.5,
    color: T.greyMid,
    fontFamily: T.fontRegular,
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

  // Law Details Screen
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
  detailHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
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

  // PDF Download Action Card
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
  pdfBtnRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    gap: 12,
  },
  viewPdfBtn: {
    backgroundColor: T.dark,
    borderRadius: 6,
    height: 40,
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    maxWidth: 140,
  },
  viewPdfBtnText: {
    color: T.white,
    fontSize: 13,
    fontFamily: T.fontSemiBold,
  },
  downloadBtn: {
    backgroundColor: T.white,
    borderColor: T.greyBorder,
    borderWidth: 0.8,
    borderRadius: 6,
    height: 40,
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    maxWidth: 140,
  },
  downloadBtnText: {
    color: T.dark,
    fontSize: 13,
    fontFamily: T.fontSemiBold,
  },

  // Notice Card
  noticeCard: {
    flexDirection: 'row',
    backgroundColor: '#E8F5E9',
    borderColor: '#C8E6C9',
    borderWidth: 0.8,
    borderRadius: T.cardRadius,
    padding: 16,
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 20,
  },
  noticeIconWrap: {
    paddingTop: 2,
  },
  noticeText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: T.fontRegular,
    color: '#2E7D32',
    lineHeight: 18,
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
