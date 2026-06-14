import React, { useState, useEffect } from 'react';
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
import { ArrowLeft, Send, CheckCircle } from 'lucide-react-native';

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

interface FeedbackScreenProps {
  navTab: string;
  setNavTab: (tabName: string) => void;
  prefilledBillId: string | null;
  setPrefilledBillId: (billId: string | null) => void;
}

export default function FeedbackScreen({ 
  navTab, 
  setNavTab, 
  prefilledBillId, 
  setPrefilledBillId 
}: FeedbackScreenProps) {
  const [fullName, setFullName] = useState('Vincent Adebayo');
  const [email, setEmail] = useState('vincent@example.com');
  const [stateOfResidence, setStateOfResidence] = useState('Ekiti');
  const [billRef, setBillRef] = useState(prefilledBillId || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Sync prefilled bill reference ID if changed externally
  useEffect(() => {
    if (prefilledBillId) {
      setBillRef(prefilledBillId);
    }
  }, [prefilledBillId]);

  const handleBack = () => {
    if (prefilledBillId) {
      // If we navigated from Bills Details, go back to Bills
      setPrefilledBillId(null);
      setNavTab('bills');
    } else {
      setNavTab('home');
    }
  };

  const handleSubmit = () => {
    if (fullName.trim() === '' || email.trim() === '' || stateOfResidence.trim() === '' || subject.trim() === '' || message.trim() === '') {
      alert('Please fill in all required fields.');
      return;
    }
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubject('');
    setMessage('');
    setBillRef('');
    setPrefilledBillId(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={T.bg} />
      
      {submitted ? (
        <View style={styles.successContainer}>
          <View style={styles.successInner}>
            <View style={styles.successIconOuter}>
              <CheckCircle color={T.dark} size={68} strokeWidth={1} />
            </View>
            <Text style={styles.successTitle}>Feedback Submitted</Text>
            <Text style={styles.successDesc}>
              Thank you for your feedback. A verification link has been sent to your email. Your submission will enter our moderation queue once verified.
            </Text>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.85}>
              <Text style={styles.resetBtnText}>Submit Another</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {/* Header Back Button */}
          <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
            <ArrowLeft color={T.dark} size={20} />
            <Text style={styles.backBtnText}>Public Feedback</Text>
          </TouchableOpacity>

          {/* Intro Text */}
          <Text style={styles.introText}>
            Submit your opinion on bills or legislative matters. Email verification required.
          </Text>

          {/* Form Fields Card */}
          <View style={styles.card}>
            {/* Full Name */}
            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput 
              style={styles.textInput}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              placeholderTextColor="#999"
            />

            {/* Email Address */}
            <Text style={styles.fieldLabel}>Email Address *</Text>
            <TextInput 
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* State of Residence */}
            <Text style={styles.fieldLabel}>State of Residence *</Text>
            <TextInput 
              style={styles.textInput}
              value={stateOfResidence}
              onChangeText={setStateOfResidence}
              placeholder="Enter state of residence"
              placeholderTextColor="#999"
            />

            {/* Bill Reference */}
            <Text style={styles.fieldLabel}>Bill Reference (optional)</Text>
            <TextInput 
              style={styles.textInput}
              value={billRef}
              onChangeText={setBillRef}
              placeholder="e.g. HB-024"
              placeholderTextColor="#999"
              autoCapitalize="characters"
            />

            {/* Subject */}
            <Text style={styles.fieldLabel}>Subject *</Text>
            <TextInput 
              style={styles.textInput}
              value={subject}
              onChangeText={setSubject}
              placeholder="Brief subject of your feedback"
              placeholderTextColor="#999"
            />

            {/* Message */}
            <View style={styles.labelCountRow}>
              <Text style={styles.fieldLabel}>Message *</Text>
              <Text style={styles.countText}>{message.length}/1000</Text>
            </View>
            <TextInput 
              style={[styles.textInput, styles.textArea]}
              value={message}
              onChangeText={setMessage}
              placeholder="Write your feedback here..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
              maxLength={1000}
              textAlignVertical="top"
            />

            {/* Submit Button */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
              <Send color={T.white} size={15} style={{ marginRight: 6 }} />
              <Text style={styles.submitBtnText}>Submit Feedback</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* Bottom Navigation */}
      <BottomNav active={navTab} onPress={setNavTab} />
    </SafeAreaView>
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 12,
  },
  backBtnText: {
    fontSize: 18,
    fontFamily: T.fontSemiBold,
    color: T.dark,
  },
  introText: {
    fontSize: 12.5,
    fontFamily: T.fontRegular,
    color: T.grey,
    lineHeight: 18,
    marginLeft: 4,
    marginBottom: 16,
  },
  card: {
    backgroundColor: T.white,
    borderRadius: T.cardRadius,
    padding: 16,
    borderWidth: 0.5,
    borderColor: '#EAEAEA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  fieldLabel: {
    fontFamily: T.fontSemiBold,
    fontSize: 12.5,
    color: T.dark,
    marginBottom: 6,
  },
  labelCountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countText: {
    fontFamily: T.fontRegular,
    fontSize: 11.5,
    color: T.greyMid,
  },
  textInput: {
    backgroundColor: '#F5F5F5',
    borderWidth: 0.8,
    borderColor: '#E0E0E0',
    borderRadius: 6,
    height: 42,
    paddingHorizontal: 12,
    fontFamily: T.fontRegular,
    fontSize: 13.5,
    color: T.dark,
    marginBottom: 16,
  },
  textArea: {
    height: 110,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: T.dark,
    borderRadius: 6,
    height: 44,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    fontFamily: T.fontSemiBold,
    fontSize: 13.5,
    color: T.white,
  },

  // Success Confirmation Screen
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  successInner: {
    alignItems: 'center',
    width: '100%',
  },
  successIconOuter: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 18,
    fontFamily: T.fontSemiBold,
    color: T.dark,
    marginBottom: 10,
    textAlign: 'center',
  },
  successDesc: {
    fontSize: 13,
    fontFamily: T.fontRegular,
    color: T.grey,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  resetBtn: {
    backgroundColor: T.dark,
    borderRadius: 6,
    height: 42,
    width: '60%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: T.fontSemiBold,
    fontSize: 13,
    color: T.white,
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
