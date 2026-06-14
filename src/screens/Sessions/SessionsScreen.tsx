import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import YoutubePlayer from '@/components/YoutubePlayer';
import { useYouTube, YouTubeVideo, YouTubeComment, fetchCommentsForVideo, postCommentForVideo } from '@/hooks/useYouTube';
import { useNotificationHandlers } from '@/hooks/useNotifications';

// ─── Figma Asset URLs ────────────────────────────────────────────────────────
const ASSETS = {
  iconHome:     "https://www.figma.com/api/mcp/asset/c690287a-b597-48c6-9da2-cc1993044cf2",
  iconBills:    "https://www.figma.com/api/mcp/asset/9c380c92-9be0-42c1-9c4d-a82496a94e34",
  iconLaws:     "https://www.figma.com/api/mcp/asset/532e0d2a-a147-48d3-a9ee-4f7f7b95dfb1",
  iconSessions: "https://www.figma.com/api/mcp/asset/121f8c0a-92eb-429b-93e6-f68c50dca262",
  iconFeedback: "https://www.figma.com/api/mcp/asset/7f90a07e-f41f-4a47-97a7-0f9ec0357165",
  iconPlay:     "https://www.figma.com/api/mcp/asset/adb4ca56-2bd6-4401-82de-dab44437723c",
  iconCalendar: "https://www.figma.com/api/mcp/asset/1d362f80-b640-4ce1-b10c-9afbe9a0d769",
  iconClock:    "https://www.figma.com/api/mcp/asset/89d1b7e1-75f9-4e63-b13c-bc888fae2196",
  iconChevron:  "https://www.figma.com/api/mcp/asset/c24d4b36-c580-4a57-846d-4c4afe650e55",
};

// ─── Design Tokens (from Figma) ───────────────────────────────────────────────
const T = {
  bg:           "#EAEAEA",
  white:        "#FFFFFF",
  dark:         "#212121",
  grey:         "#666666",
  greyMid:      "#888888",
  greyBorder:   "#B2B2B2",
  greyTabActive:"#8B8B8B",
  navBorder:    "#F3F4F6",
  thumbGradTop: "#464948",
  thumbGradBot: "#262827",

  fontSemiBold: "Sora_600SemiBold",
  fontRegular:  "Sora_400Regular",

  cardRadius:   10.56,
  thumbRadius:  8.45,
  tabRadius:    5,
};

const SESSION_TABS = ["Live Session", "Upcoming", "Past Session"];

interface Session {
  id: string;
  title: string;
  date: string;
  time?: string;
  isSoon?: boolean;
}

const UPCOMING_SESSIONS: Session[] = [
  {
    id: "U-101",
    title: "Integrating Firebase Auth in React Native apps",
    date: "19 Jun 2026",
    time: "10:00 AM",
    isSoon: true,
  },
  {
    id: "U-102",
    title: "State Management Deep Dive: Zustand vs Redux Toolkit",
    date: "24 Jun 2026",
    time: "02:00 PM",
    isSoon: false,
  },
  {
    id: "U-103",
    title: "React Native Performance Optimization Workshop",
    date: "30 Jun 2026",
    time: "09:00 AM",
    isSoon: false,
  },
];

const LIVE_CHAPTERS = [
  { time: "00:00", label: "Introduction to micteejaytech" },
  { time: "05:15", label: "Project Setup & Directory Structure" },
  { time: "12:40", label: "Building the Home Dashboard UI" },
  { time: "25:30", label: "Integrating YouTube Feed & WebViews", isLive: true, duration: "Live" },
  { time: "45:00", label: "Q&A Session & Wrap-up" },
];

const NAV_ITEMS = [
  { key: "home",     label: "Home",     icon: ASSETS.iconHome },
  { key: "bills",    label: "Bills",    icon: ASSETS.iconBills },
  { key: "laws",     label: "Laws",     icon: ASSETS.iconLaws },
  { key: "sessions", label: "Sessions", icon: ASSETS.iconSessions },
  { key: "feedback", label: "Feedback", icon: ASSETS.iconFeedback },
];

interface SessionsScreenProps {
  navTab: string;
  setNavTab: (tabName: string) => void;
}

export default function SessionsScreen({ navTab, setNavTab }: SessionsScreenProps) {
  const [activeTab, setActiveTab] = useState("Live Session");
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(null);

  const { liveVideo, pastVideos, upcomingVideos, loading, error, refetch } = useYouTube();

  const dynamicUpcoming: Session[] = (upcomingVideos ?? []).map((video, index) => {
    const pubDate = new Date(video.publishedAt);
    const dateStr = pubDate.toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
    const timeStr = pubDate.toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit',
    });
    return {
      id: video.videoId,
      title: video.title,
      date: dateStr,
      time: timeStr,
      isSoon: index === 0,
    };
  });

  const displayUpcoming = dynamicUpcoming.length > 0 ? dynamicUpcoming : UPCOMING_SESSIONS;

  // Register push notifications tap handler
  useNotificationHandlers(setNavTab, (videoId) => {
    // Attempt to match the tapped notification videoId from loaded streams
    let foundVideo: YouTubeVideo | null = null;
    if (liveVideo && liveVideo.videoId === videoId) {
      foundVideo = liveVideo;
    } else {
      foundVideo = pastVideos.find(v => v.videoId === videoId) || null;
    }

    if (foundVideo) {
      setSelectedVideo(foundVideo);
    } else {
      setSelectedVideo({
        videoId,
        title: "Live Session Video Stream",
        thumbnail: "",
        publishedAt: new Date().toISOString(),
      });
    }
  });

  if (selectedVideo) {
    return <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />;
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />

      <Text style={s.pageTitle}>Sessions</Text>

      {/* Tab Switcher */}
      <View style={s.tabRow}>
        {SESSION_TABS.map((tab) => {
          const isActive = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              style={[s.tab, isActive && s.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.75}
            >
              <Text style={[s.tabText, isActive && s.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tab Content */}
      {loading ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={T.greyMid} />
        </View>
      ) : error ? (
        <View style={s.centerContainer}>
          <Text style={s.errorText}>Error: {error}</Text>
          <TouchableOpacity style={s.retryBtn} onPress={refetch}>
            <Text style={s.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : activeTab === "Live Session" ? (
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={T.greyMid} />}
          showsVerticalScrollIndicator={false}
        >
          <LiveBanner video={liveVideo} />
          {liveVideo && (
            <>
              <CommentsSection videoId={liveVideo.videoId} />
              <View style={s.section}>
                <Text style={s.sectionLabel}>Chapters</Text>
                {LIVE_CHAPTERS.map((ch, i) => (
                  <View
                    key={i}
                    style={[s.chapterRow, ch.isLive && s.chapterRowActive]}
                  >
                    <Text style={s.chapterTime}>{ch.time}</Text>
                    <Text
                      style={[s.chapterLabel, ch.isLive && s.chapterLabelActive]}
                      numberOfLines={1}
                    >
                      {ch.label}
                    </Text>
                    {ch.isLive && (
                      <View style={s.chapterLiveBadge}>
                        <Text style={s.chapterLiveBadgeText}>
                          • LIVE {ch.duration}
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      ) : activeTab === "Past Session" ? (
        <FlatList
          data={pastVideos}
          keyExtractor={(item) => item.videoId}
          contentContainerStyle={s.scrollContent}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={T.greyMid} />}
          renderItem={({ item }) => (
            <PastVideoCard item={item} onPress={setSelectedVideo} />
          )}
          ListEmptyComponent={
            <View style={s.emptyLive}>
              <Text style={s.emptySubtitle}>No past live recordings found.</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={displayUpcoming}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.scrollContent}
          renderItem={({ item }) => (
            <UpcomingCard session={item} />
          )}
        />
      )}

      {/* Bottom Nav */}
      <BottomNav active={navTab} onPress={setNavTab} />
    </SafeAreaView>
  );
}

// ─── Live Banner ─────────────────────────────────────────────────────────────
interface LiveBannerProps {
  video: YouTubeVideo | null;
}

function LiveBanner({ video }: LiveBannerProps) {
  const [playing, setPlaying] = useState(true);

  if (!video) {
    return (
      <View style={s.emptyLive}>
        <Text style={s.emptyIcon}>📡</Text>
        <Text style={s.emptyTitle}>No Live Session Right Now</Text>
        <Text style={s.emptySubtitle}>
          You'll get a push notification the moment @micteejaytech goes live.
        </Text>
      </View>
    );
  }

  return (
    <View style={s.liveContainer}>
      <View style={s.liveBadgeRow}>
        <View style={s.liveBadge}>
          <View style={s.liveDot} />
          <Text style={s.liveBadgeText}>LIVE NOW</Text>
        </View>
      </View>
      <View style={s.playerWebViewContainer}>
        <YoutubePlayer
          height={220}
          videoId={video.videoId}
          play={playing}
          onChangeState={(event: any) => {
            if (event === 'ended') setPlaying(false);
          }}
        />
      </View>
      <View style={s.liveInfo}>
        <Text style={s.liveTitle}>{video.title}</Text>
        <TouchableOpacity
          style={s.watchBtn}
          onPress={() => setPlaying(p => !p)}
          activeOpacity={0.8}
        >
          <Text style={s.watchBtnText}>{playing ? '⏸ Pause' : '▶ Watch Live'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Past Session Card ────────────────────────────────────────────────────────
interface PastVideoCardProps {
  item: YouTubeVideo;
  onPress: (item: YouTubeVideo) => void;
}

function PastVideoCard({ item, onPress }: PastVideoCardProps) {
  const date = new Date(item.publishedAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <TouchableOpacity style={s.card} onPress={() => onPress(item)} activeOpacity={0.85}>
      <View style={s.cardThumb}>
        <Image source={{ uri: item.thumbnail }} style={s.thumbImage} resizeMode="cover" />
        <View style={s.thumbOverlay}>
          <Image source={{ uri: ASSETS.iconPlay }} style={s.cardPlayIcon} resizeMode="contain" />
        </View>
        <View style={s.recTag}>
          <Text style={s.recTagText}>REC</Text>
        </View>
      </View>
      <View style={s.cardInfo}>
        <Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={s.cardMeta}>
          <View style={s.metaItem}>
            <Image source={{ uri: ASSETS.iconCalendar }} style={s.metaIcon} resizeMode="contain" />
            <Text style={s.metaText}>{date}</Text>
          </View>
        </View>
      </View>
      <View style={s.cardChevronWrap}>
        <Image source={{ uri: ASSETS.iconChevron }} style={s.cardChevron} resizeMode="contain" />
      </View>
    </TouchableOpacity>
  );
}

// ─── Upcoming Session Card ────────────────────────────────────────────────────
interface UpcomingCardProps {
  session: Session;
}

function UpcomingCard({ session }: UpcomingCardProps) {
  return (
    <View style={s.card}>
      <View style={s.cardThumb}>
        <Image source={{ uri: ASSETS.iconPlay }} style={s.cardPlayIcon} resizeMode="contain" />
      </View>
      <View style={s.cardInfo}>
        <View style={s.upcomingTitleRow}>
          <Text style={[s.cardTitle, { flex: 1 }]} numberOfLines={2}>
            {session.title}
          </Text>
          {session.isSoon && (
            <View style={s.soonBadge}>
              <Text style={s.soonBadgeText}>SOON</Text>
            </View>
          )}
        </View>
        <View style={s.cardMeta}>
          <View style={s.metaItem}>
            <Image source={{ uri: ASSETS.iconCalendar }} style={s.metaIcon} resizeMode="contain" />
            <Text style={s.metaText}>{session.date}</Text>
          </View>
          {session.time && (
            <View style={s.metaItem}>
              <Image source={{ uri: ASSETS.iconClock }} style={s.metaIcon} resizeMode="contain" />
              <Text style={s.metaText}>{session.time}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

// ─── Video Modal ─────────────────────────────────────────────────────────────
interface VideoModalProps {
  video: YouTubeVideo;
  onClose: () => void;
}

function VideoModal({ video, onClose }: VideoModalProps) {
  const [playing, setPlaying] = useState(true);
  return (
    <SafeAreaView style={s.modal} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor="#111111" />
      <TouchableOpacity style={s.modalClose} onPress={onClose} activeOpacity={0.7}>
        <Text style={s.modalCloseText}>✕ Close Video</Text>
      </TouchableOpacity>
      <View style={s.modalPlayerContainer}>
        <YoutubePlayer
          height={230}
          videoId={video.videoId}
          play={playing}
          onChangeState={(e: any) => { if (e === 'ended') setPlaying(false); }}
        />
      </View>
      <ScrollView style={s.modalInfo} showsVerticalScrollIndicator={false}>
        <Text style={s.modalTitle}>{video.title}</Text>
        {video.description ? (
          <Text style={s.modalDesc}>{video.description}</Text>
        ) : null}
        <CommentsSection videoId={video.videoId} isDarkTheme={true} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────
interface BottomNavProps {
  active: string;
  onPress: (tab: string) => void;
}

function BottomNav({ active, onPress }: BottomNavProps) {
  return (
    <View style={s.navWrap}>
      <View style={s.navInner}>
        {NAV_ITEMS.map((item) => {
          const isActive = item.key === active;
          return (
            <TouchableOpacity
              key={item.key}
              style={s.navBtn}
              onPress={() => onPress(item.key)}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: item.icon }}
                style={[s.navIcon, { opacity: isActive ? 1 : 0.45 }]}
                resizeMode="contain"
              />
              <Text style={[s.navLabel, isActive && s.navLabelActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={s.homeBar} />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: T.bg,
  },
  pageTitle: {
    fontFamily: T.fontSemiBold,
    fontSize: 18,
    lineHeight: 35,
    color: T.dark,
    marginLeft: 21,
    marginTop: 18,
    marginBottom: 14,
  },
  tabRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    gap: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    height: 33,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: T.white,
    borderWidth: 0.5,
    borderColor: T.greyBorder,
    borderRadius: T.tabRadius,
    paddingHorizontal: 10,
  },
  tabActive: {
    backgroundColor: T.greyTabActive,
    borderColor: T.greyBorder,
  },
  tabText: {
    fontFamily: T.fontRegular,
    fontSize: 12,
    color: "#000000",
  },
  tabTextActive: {
    color: T.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    gap: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontFamily: T.fontRegular,
    fontSize: 14,
    color: '#E53935',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: T.dark,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  retryBtnText: {
    fontFamily: T.fontSemiBold,
    fontSize: 13,
    color: T.white,
  },

  // Cards
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16.9,
    gap: 12.675,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1.056 },
    shadowOpacity: 0.1,
    shadowRadius: 1.584,
    elevation: 2,
  },
  cardThumb: {
    width: 84.5,
    height: 61.25,
    borderRadius: T.thumbRadius,
    backgroundColor: T.thumbGradBot,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    position: 'relative',
  },
  thumbImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  thumbOverlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  recTag: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: "rgba(0,0,0,0.65)",
    borderRadius: 3,
    paddingHorizontal: 4,
    paddingVertical: 1.5,
  },
  recTagText: {
    color: T.white,
    fontSize: 8,
    fontWeight: "700",
  },
  cardPlayIcon: {
    width: 20,
    height: 20,
    tintColor: T.white,
  },
  cardInfo: {
    flex: 1,
    justifyContent: "flex-start",
  },
  cardTitle: {
    fontFamily: T.fontSemiBold,
    fontSize: 13,
    lineHeight: 17.85,
    color: T.dark,
    marginBottom: 4,
  },
  cardMeta: {
    flexDirection: "row",
    gap: 12.675,
    marginTop: 4,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaIcon: {
    width: 12,
    height: 12,
    tintColor: T.grey,
  },
  metaText: {
    fontFamily: T.fontRegular,
    fontSize: 11,
    color: T.grey,
  },
  cardChevronWrap: {
    paddingTop: 4,
  },
  cardChevron: {
    width: 14,
    height: 14,
    tintColor: T.greyMid,
  },
  upcomingTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  soonBadge: {
    backgroundColor: "#F57C00",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginTop: 2,
  },
  soonBadgeText: {
    fontFamily: T.fontSemiBold,
    fontSize: 8,
    color: T.white,
  },

  // Live Stream
  liveContainer: {
    marginBottom: 4,
  },
  liveBadgeRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E53935",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: T.white,
  },
  liveBadgeText: {
    fontFamily: T.fontSemiBold,
    color: T.white,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  playerWebViewContainer: {
    height: 220,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  liveInfo: {
    backgroundColor: T.white,
    borderRadius: 10,
    padding: 14,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  liveTitle: {
    fontFamily: T.fontSemiBold,
    fontSize: 14,
    color: T.dark,
    marginBottom: 10,
  },
  watchBtn: {
    backgroundColor: T.dark,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  watchBtnText: {
    fontFamily: T.fontSemiBold,
    color: T.white,
    fontSize: 13,
  },
  emptyLive: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: T.fontSemiBold,
    fontSize: 16,
    color: T.dark,
    marginBottom: 8,
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: T.fontRegular,
    fontSize: 13,
    color: T.greyMid,
    textAlign: "center",
    lineHeight: 20,
  },

  // Chapters
  section: {
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    marginTop: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionLabel: {
    fontFamily: T.fontSemiBold,
    fontSize: 11,
    color: T.greyMid,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  chapterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: 7,
    gap: 10,
  },
  chapterRowActive: {
    backgroundColor: "#F5F5F5",
  },
  chapterTime: {
    fontFamily: T.fontRegular,
    fontSize: 11,
    color: "#AAAAAA",
    width: 38,
  },
  chapterLabel: {
    flex: 1,
    fontFamily: T.fontRegular,
    fontSize: 12.5,
    color: "#555555",
  },
  chapterLabelActive: {
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  chapterLiveBadge: {
    backgroundColor: "rgba(229,57,53,0.1)",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  chapterLiveBadgeText: {
    fontSize: 9,
    fontFamily: T.fontSemiBold,
    color: "#E53935",
  },

  // Bottom Navigation
  navWrap: {
    borderTopWidth: 1,
    borderTopColor: T.navBorder,
    backgroundColor: T.white,
    paddingBottom: 8,
  },
  navInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    height: 58,
  },
  navBtn: {
    alignItems: "center",
    justifyContent: "center",
    width: 65,
  },
  navIcon: {
    width: 22,
    height: 22,
  },
  navLabel: {
    fontFamily: T.fontRegular,
    fontSize: 10,
    color: T.dark,
    marginTop: 4,
    opacity: 0.45,
  },
  navLabelActive: {
    fontFamily: T.fontSemiBold,
    opacity: 1,
  },
  homeBar: {
    width: 120,
    height: 4,
    borderRadius: 2,
    backgroundColor: T.dark,
    alignSelf: "center",
    marginTop: 4,
    marginBottom: 8,
  },

  // Video Modal
  modal: {
    flex: 1,
    backgroundColor: '#111111',
  },
  modalClose: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  modalCloseText: {
    color: '#AAAAAA',
    fontSize: 14,
    fontFamily: T.fontSemiBold,
  },
  modalPlayerContainer: {
    backgroundColor: '#000000',
  },
  modalInfo: {
    padding: 16,
    flex: 1,
  },
  modalTitle: {
    fontSize: 16,
    fontFamily: T.fontSemiBold,
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 12,
  },
  modalDesc: {
    fontSize: 13,
    fontFamily: T.fontRegular,
    color: '#CCCCCC',
    lineHeight: 20,
  },
});

// ─── Comments Section ────────────────────────────────────────────────────────
interface CommentsSectionProps {
  videoId: string;
  isDarkTheme?: boolean;
}

function CommentsSection({ videoId, isDarkTheme = false }: CommentsSectionProps) {
  const [comments, setComments] = useState<YouTubeComment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadComments = async () => {
    setLoadingComments(true);
    const data = await fetchCommentsForVideo(videoId);
    setComments(data);
    setLoadingComments(false);
  };

  useEffect(() => {
    loadComments();
    const interval = setInterval(loadComments, 10_000);
    return () => clearInterval(interval);
  }, [videoId]);

  const handleSubmit = async () => {
    if (!newCommentText.trim()) return;
    setSubmitting(true);
    const success = await postCommentForVideo(videoId, newCommentText);
    if (success) {
      setNewCommentText("");
      loadComments();
    }
    setSubmitting(false);
  };

  return (
    <View style={[sc.container, isDarkTheme && sc.containerDark]}>
      <Text style={[sc.header, isDarkTheme && sc.headerDark]}>Comments ({comments.length})</Text>
      
      <View style={sc.inputRow}>
        <TextInput
          style={[sc.input, isDarkTheme && sc.inputDark]}
          placeholder="Add a public comment..."
          placeholderTextColor={isDarkTheme ? '#888' : '#666'}
          value={newCommentText}
          onChangeText={setNewCommentText}
          editable={!submitting}
        />
        <TouchableOpacity
          style={sc.sendBtn}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={sc.sendBtnText}>Post</Text>
          )}
        </TouchableOpacity>
      </View>

      {loadingComments && comments.length === 0 ? (
        <ActivityIndicator size="small" color={isDarkTheme ? '#fff' : '#666'} style={{ marginVertical: 20 }} />
      ) : comments.length === 0 ? (
        <Text style={[sc.emptyText, isDarkTheme && sc.emptyTextDark]}>No comments yet. Be the first to comment!</Text>
      ) : (
        <View style={sc.list}>
          {comments.map((item) => (
            <View key={item.id} style={sc.commentCard}>
              {item.authorAvatar ? (
                <Image source={{ uri: item.authorAvatar }} style={sc.avatar} />
              ) : (
                <View style={sc.avatarFallback}>
                  <Text style={sc.avatarFallbackText}>{item.authorName[0]?.toUpperCase()}</Text>
                </View>
              )}
              <View style={sc.commentContent}>
                <View style={sc.commentHeader}>
                  <Text style={[sc.author, isDarkTheme && sc.authorDark]} numberOfLines={1}>{item.authorName}</Text>
                  <Text style={sc.time}>{new Date(item.publishedAt).toLocaleDateString()}</Text>
                </View>
                <Text style={[sc.commentText, isDarkTheme && sc.commentTextDark]}>{item.text}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const sc = StyleSheet.create({
  container: {
    marginTop: 16,
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  containerDark: {
    backgroundColor: '#1C1C1E',
    marginTop: 20,
  },
  header: {
    fontFamily: T.fontSemiBold,
    fontSize: 14,
    color: T.dark,
    marginBottom: 12,
  },
  headerDark: {
    color: '#FFFFFF',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13,
    color: T.dark,
  },
  inputDark: {
    backgroundColor: '#2C2C2E',
    color: '#FFFFFF',
  },
  sendBtn: {
    backgroundColor: T.dark,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  sendBtnText: {
    fontFamily: T.fontSemiBold,
    color: '#FFFFFF',
    fontSize: 13,
  },
  emptyText: {
    fontFamily: T.fontRegular,
    fontSize: 12,
    color: T.greyMid,
    textAlign: 'center',
    marginVertical: 12,
  },
  emptyTextDark: {
    color: '#8E8E93',
  },
  list: {
    gap: 12,
  },
  commentCard: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#DDD',
  },
  avatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#8B8B8B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarFallbackText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: T.fontSemiBold,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  author: {
    fontFamily: T.fontSemiBold,
    fontSize: 12,
    color: T.dark,
    maxWidth: '70%',
  },
  authorDark: {
    color: '#FFFFFF',
  },
  time: {
    fontFamily: T.fontRegular,
    fontSize: 10,
    color: T.greyMid,
  },
  commentText: {
    fontFamily: T.fontRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#444444',
  },
  commentTextDark: {
    color: '#DDDDDD',
  },
});
