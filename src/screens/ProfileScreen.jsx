import React, { useMemo } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { useSelector } from 'react-redux'
import { selectAuth } from '../store/store'
import firestoreService from '../services/firestoreService' // fixed relative path

const { width } = Dimensions.get('window')

const getUserTypeLabel = (userType) => {
  switch (userType) {
    case 'job_seeker':
      return '🔍 Job Seeker'
    case 'company_poster':
      return '🏢 Company Representative'
    case 'recruiter':
      return '🤝 Recruiter'
    default:
      return 'User'
  }
}

export default function ProfileScreen({
  navigation,
  user: propUser,
  userProfile: propUserProfile,
  onSignOut,
}) {
  // Prefer Redux values; fall back to props if provided
  const auth = useSelector(selectAuth) || {}
  const user = propUser || auth.user
  const userProfile = propUserProfile || auth.profile

  const profileCompletion = useMemo(() => {
    if (!userProfile || !userProfile.profile) return 0
    try {
      return firestoreService.getProfileCompletionPercentage(
        userProfile.profile,
        userProfile.userType
      )
    } catch {
      return 0
    }
  }, [userProfile])

  const getProfileSections = () => {
    const sections = []
    sections.push({
      title: 'Basic Info',
      subtitle: 'Name, phone, and contact details',
      key: 'basic',
    })

    if (userProfile?.userType === 'job_seeker') {
      sections.push(
        { title: 'About', subtitle: 'Tell others about yourself', key: 'about' },
        { title: 'Experience', subtitle: 'Add your work experience', key: 'experience' },
        { title: 'Skills', subtitle: 'Showcase your skills', key: 'skills' },
        { title: 'Education', subtitle: 'Add your educational background', key: 'education' },
        { title: 'Preferences', subtitle: 'Job preferences and salary expectations', key: 'preferences' }
      )
    } else if (userProfile?.userType === 'company_poster') {
      sections.push(
        { title: 'Company Info', subtitle: 'Company details and description', key: 'company' },
        { title: 'Position', subtitle: 'Your role at the company', key: 'company' } // maps to company section
      )
    } else if (userProfile?.userType === 'recruiter') {
      sections.push(
        { title: 'Agency Info', subtitle: 'Recruitment agency details', key: 'agency' },
        { title: 'Specializations', subtitle: 'Industries you recruit for', key: 'agency' } // maps to agency section
      )
    }

    sections.push({ title: 'Settings', subtitle: 'Privacy and account settings', key: 'settings' })
    return sections
  }

  const handleProfileAction = (action) => {
    if (action === 'edit') {
      // Navigate to EditProfile (section: basic by default)
      navigation.navigate('EditProfile', {
        user,
        userProfile,
        section: 'basic',
      })
    } else if (action === 'share') {
      Alert.alert(
        'Share Profile',
        'Profile sharing functionality will be implemented in the next update.',
        [{ text: 'OK' }]
      )
    }
  }

  const handleSectionPress = (sectionKey) => {
    if (sectionKey === 'settings') {
      Alert.alert('Coming soon', 'Settings will be available in a future update.')
      return
    }
    navigation.navigate('EditProfile', {
      user,
      userProfile,
      section: sectionKey,
    })
  }

  if (!user || !userProfile) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={{ marginTop: 12, color: '#666' }}>Loading profile...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={styles.profileImageContainer}>
            <Image
              source={{
                uri:
                  user?.photoURL ||
                  'https://via.placeholder.com/100x100/CCCCCC/FFFFFF?text=User',
              }}
              style={styles.profileImage}
            />
          </View>

          <Text style={styles.userName}>
            {user?.displayName || user?.email?.split('@')[0] || 'User'}
          </Text>

          <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>

          {userProfile && (
            <View style={styles.userTypeContainer}>
              <Text style={styles.userTypeText}>{getUserTypeLabel(userProfile.userType)}</Text>
            </View>
          )}
        </View>

        {/* Profile Completion */}
        <View style={styles.completionContainer}>
          <Text style={styles.completionTitle}>Profile Completion</Text>
          <View style={styles.progressBarContainer}>
            <View
              style={[
                styles.progressBar,
                { width: `${profileCompletion}%` },
                profileCompletion < 50
                  ? styles.progressLow
                  : profileCompletion < 80
                  ? styles.progressMedium
                  : styles.progressHigh,
              ]}
            />
          </View>
          <Text style={styles.completionText}>{profileCompletion}% Complete</Text>
          {profileCompletion < 100 && (
            <Text style={styles.completionHint}>
              Complete your profile to attract more opportunities!
            </Text>
          )}
        </View>

        {/* Profile Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Connections</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>
              {userProfile?.userType === 'job_seeker' ? 'Applications' : 'Posts'}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Views</Text>
          </View>
        </View>

        {/* Profile Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleProfileAction('edit')}>
            <Text style={styles.actionButtonText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={() => handleProfileAction('share')}>
            <Text style={styles.actionButtonText}>Share Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Sections */}
        <View style={styles.sectionsContainer}>
          {getProfileSections().map((section) => (
            <TouchableOpacity
              key={section.key}
              style={styles.sectionItem}
              onPress={() => handleSectionPress(section.key)}
            >
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Out Section */}
        <View style={styles.settingsContainer}>
          <TouchableOpacity style={[styles.settingItem, styles.signOutItem]} onPress={onSignOut}>
            <Text style={[styles.settingText, styles.signOutText]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 20 },
  headerSection: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  profileImageContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F5F5F5' },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#333333', marginBottom: 5 },
  userEmail: { fontSize: 16, color: '#666666', marginBottom: 10 },
  userTypeContainer: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  userTypeText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },

  // Completion
  completionContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  completionTitle: { fontSize: 16, fontWeight: '600', color: '#333333', marginBottom: 8 },
  progressBarContainer: { height: 8, backgroundColor: '#F0F0F0', borderRadius: 4, marginBottom: 8 },
  progressBar: { height: '100%', borderRadius: 4 },
  progressLow: { backgroundColor: '#FF3B30' },
  progressMedium: { backgroundColor: '#FF9500' },
  progressHigh: { backgroundColor: '#34C759' },
  completionText: { fontSize: 14, fontWeight: '600', color: '#333333', marginBottom: 4 },
  completionHint: { fontSize: 12, color: '#666666', fontStyle: 'italic' },

  // Stats
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#333333', marginBottom: 5 },
  statLabel: { fontSize: 14, color: '#666666' },

  // Actions
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  actionButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },

  // Sections
  sectionsContainer: { paddingHorizontal: 20, paddingVertical: 10 },
  sectionItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333333', marginBottom: 5 },
  sectionSubtitle: { fontSize: 14, color: '#666666' },

  // Settings
  settingsContainer: { paddingHorizontal: 20, paddingVertical: 10 },
  settingItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  settingText: { fontSize: 16, color: '#333333' },
  signOutItem: { borderBottomWidth: 0 },
  signOutText: { color: '#FF3B30', fontWeight: '600' },
})