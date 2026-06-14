import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  StatusBar,
  Image,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Bell, Play } from 'lucide-react-native';
import { useYouTube } from '@/hooks/useYouTube';
import YoutubePlayer from '@/components/YoutubePlayer';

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

interface HomeScreenProps {
  navTab: string;
  setNavTab: (tabName: string) => void;
}

export default function HomeScreen({ navTab, setNavTab }: HomeScreenProps) {
  const [activeTab, setActiveTab] = useState('Live Session');
  const { liveVideo, pastVideos, loading } = useYouTube();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />
      
      {/* Scrollable Content */}
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.userInfo}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarTextShort}>V</Text>
            </View>
            <Text style={styles.greetingText}>Hi, VINCENT</Text>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <Bell color="#333" size={24} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>6</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput 
            style={styles.searchInput} 
            placeholder="Search..." 
            placeholderTextColor="#999"
          />
          <TouchableOpacity style={styles.searchButton}>
            <Search color="#FFF" size={20} />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabContainer}>
          {['Live Session', 'Upcoming', 'Past Session'].map((tab) => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.75}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live Video Preview Card */}
        {loading ? (
          <View style={[styles.videoCard, { justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator color={T.greyMid} />
          </View>
        ) : liveVideo ? (
          <View style={styles.videoCard}>
            <View style={{ width: '100%', height: 190 }}>
              <YoutubePlayer
                height={190}
                videoId={liveVideo.videoId}
                play={true}
              />
            </View>
          </View>
        ) : (
          <View style={styles.videoCard}>
            {/* Background Thumbnail Image */}
            {pastVideos[0]?.thumbnail && (
              <Image 
                source={{ uri: pastVideos[0].thumbnail }} 
                style={StyleSheet.absoluteFill} 
                resizeMode="cover"
              />
            )}
            {/* Thumbnail Overlay */}
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.45)' }]} />

            {/* Badge */}
            <View style={[styles.liveBadge, { backgroundColor: '#8B8B8B' }]}>
              <Text style={styles.liveText}>LAST SESSION</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.playButton} 
              onPress={() => {
                setNavTab('sessions');
              }} 
              activeOpacity={0.8}
            >
              <Play color="#FFF" size={24} fill="#FFF" />
            </TouchableOpacity>

            <View style={styles.videoFooter}>
              <Text style={styles.videoTitle} numberOfLines={1}>
                {pastVideos[0] ? pastVideos[0].title : 'No sessions available'}
              </Text>
              {pastVideos[0] ? (
                <Text style={styles.viewerCount}>
                  📅 {new Date(pastVideos[0].publishedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                </Text>
              ) : null}
            </View>
          </View>
        )}

        {/* Featured Bills Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Bills</Text>
          <TouchableOpacity onPress={() => setNavTab('bills')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          {/* Bill Card 1 */}
          <View style={styles.billCard}>
            <View style={styles.billBadge}>
              <Text style={styles.billBadgeText}>• First Reading</Text>
            </View>
            <Text style={styles.billTitle}>Healthcare Reform Bill</Text>
            <View style={styles.billFooter}>
              <TouchableOpacity style={styles.viewDetailBtn} onPress={() => setNavTab('bills')}>
                <Text style={styles.viewDetailText}>View Detail</Text>
              </TouchableOpacity>
              <Text style={styles.billId}>HB-024</Text>
            </View>
          </View>

          {/* Bill Card 2 */}
          <View style={styles.billCard}>
            <View style={[styles.billBadge, { borderColor: '#4CAF50' }]}>
              <Text style={[styles.billBadgeText, { color: '#4CAF50' }]}>• Passed</Text>
            </View>
            <Text style={styles.billTitle}>Education Funding Act</Text>
            <View style={styles.billFooter}>
              <TouchableOpacity style={styles.viewDetailBtn} onPress={() => setNavTab('bills')}>
                <Text style={styles.viewDetailText}>View Detail</Text>
              </TouchableOpacity>
              <Text style={styles.billId}>HB-032</Text>
            </View>
          </View>
        </ScrollView>

        {/* Recent Laws Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Laws</Text>
          <TouchableOpacity onPress={() => setNavTab('laws')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {/* Law List Item 1 */}
        <View style={styles.lawItem}>
          <View style={styles.lawIconContainer}>
            <View style={styles.emblemCircle}>
              <View style={styles.emblemInner} />
            </View>
          </View>
          <View style={styles.lawInfo}>
            <Text style={styles.lawTitle}>Tax Reform Law 2026</Text>
            <Text style={styles.lawDate}>Enacted 28 Apr 2026</Text>
          </View>
          <View style={styles.lawAction}>
            <Text style={styles.lawId}>LAW-014</Text>
            <TouchableOpacity style={styles.lawViewBtn} onPress={() => setNavTab('laws')}>
              <Text style={styles.lawViewText}>View</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Law List Item 2 */}
        <View style={styles.lawItem}>
          <View style={styles.lawIconContainer}>
            <View style={styles.emblemCircle}>
              <View style={styles.emblemInner} />
            </View>
          </View>
          <View style={styles.lawInfo}>
            <Text style={styles.lawTitle}>Public Health Amendment Law</Text>
            <Text style={styles.lawDate}>Enacted 12 May 2026</Text>
          </View>
          <View style={styles.lawAction}>
            <Text style={styles.lawId}>LAW-015</Text>
            <TouchableOpacity style={styles.lawViewBtn} onPress={() => setNavTab('laws')}>
              <Text style={styles.lawViewText}>View</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <BottomNav active={navTab} onPress={setNavTab} />
    </SafeAreaView>
  );
}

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: T.bg,
  },
  scrollContainer: {
    paddingHorizontal: 16,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: T.greyTabActive,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarTextShort: {
    color: T.white,
    fontWeight: 'bold',
    fontFamily: T.fontSemiBold,
    fontSize: 18,
  },
  greetingText: {
    fontSize: 18,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    letterSpacing: 0.5,
  },
  notificationBtn: {
    position: 'relative',
    padding: 4,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#E53935',
    borderRadius: 9,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: T.white,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: T.greyBorder,
    overflow: 'hidden',
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 15,
    height: 46,
    fontSize: 15,
    fontFamily: T.fontRegular,
    color: T.dark,
  },
  searchButton: {
    backgroundColor: T.greyTabActive,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Session Tabs
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: T.white,
    alignItems: 'center',
    borderRadius: T.tabRadius,
    borderWidth: 0.5,
    borderColor: T.greyBorder,
  },
  activeTabButton: {
    backgroundColor: T.greyTabActive,
    borderColor: T.greyBorder,
  },
  tabText: {
    fontSize: 12,
    fontFamily: T.fontRegular,
    color: '#000000',
  },
  activeTabText: {
    color: T.white,
  },
  // Video Card
  videoCard: {
    backgroundColor: T.dark,
    borderRadius: T.cardRadius,
    height: 190,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 25,
    overflow: 'hidden',
  },
  liveBadge: {
    position: 'absolute',
    top: 15,
    left: 15,
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: T.white,
    marginRight: 5,
  },
  liveText: {
    color: T.white,
    fontSize: 11,
    fontFamily: T.fontSemiBold,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  videoTitle: {
    color: T.white,
    fontSize: 13,
    fontFamily: T.fontSemiBold,
  },
  viewerCount: {
    color: T.white,
    fontSize: 12,
    fontFamily: T.fontRegular,
  },
  // Section Typography
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  viewAllText: {
    color: T.greyMid,
    fontSize: 14,
    fontFamily: T.fontRegular,
  },
  // Horizontal Slider Cards
  horizontalScroll: {
    marginBottom: 25,
    overflow: 'visible',
  },
  billCard: {
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    width: 290,
    marginRight: 15,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
  },
  billBadge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: T.greyBorder,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 12,
  },
  billBadgeText: {
    fontSize: 11,
    color: T.grey,
    fontFamily: T.fontRegular,
  },
  billTitle: {
    fontSize: 16,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 20,
  },
  billFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewDetailBtn: {
    backgroundColor: T.greyTabActive,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  viewDetailText: {
    color: T.white,
    fontSize: 12,
    fontFamily: T.fontSemiBold,
  },
  billId: {
    color: T.greyMid,
    fontSize: 13,
    fontFamily: T.fontRegular,
  },
  // Recent Law Items
  lawItem: {
    flexDirection: 'row',
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 15,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#E0E0E0',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.5,
    elevation: 2,
  },
  lawIconContainer: {
    marginRight: 12,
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
  lawInfo: {
    flex: 1,
    paddingRight: 10,
  },
  lawTitle: {
    fontSize: 14,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 4,
  },
  lawDate: {
    fontSize: 12,
    color: T.grey,
    fontFamily: T.fontRegular,
  },
  lawAction: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 40,
  },
  lawId: {
    fontSize: 12,
    color: T.greyMid,
    fontFamily: T.fontSemiBold,
  },
  lawViewBtn: {
    backgroundColor: '#EAEAEA',
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 4,
  },
  lawViewText: {
    fontSize: 11,
    color: T.grey,
    fontFamily: T.fontRegular,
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
