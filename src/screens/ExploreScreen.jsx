import React, { useEffect, useRef } from 'react'
import {
  View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, StatusBar, Dimensions, Alert, Animated, PanResponder,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { selectAuth, selectExplore } from '../store/store'
import { loadExploreData, swipeLeft, swipeRight } from '../store/exploreSlice'
import { showAlert } from '../store/uiSlice'

const { width } = Dimensions.get('window')

const ExploreScreen = ({ navigation }) => {
  const dispatch = useDispatch()
  const { profile: userProfile } = useSelector(selectAuth)
  const { items, status, currentIndex } = useSelector(selectExplore)
  const loading = status === 'loading'

  useEffect(() => {
    if (userProfile?.userType) {
      dispatch(loadExploreData(userProfile.userType))
    }
  }, [dispatch, userProfile?.userType])

  const onRefresh = () => {
    if (userProfile?.userType) dispatch(loadExploreData(userProfile.userType))
  }

  const getScreenTitle = () => {
    const ut = userProfile?.userType
    if (ut === 'job_seeker') return 'Job Opportunities'
    if (ut === 'company_poster') return 'Potential Candidates'
    if (ut === 'recruiter') return 'Talent Pool'
    return 'Explore'
    }

  const handlePostJob = () => {
    navigation.navigate('PostJob')
  }

  const moveRight = async (item) => {
    const res = await dispatch(swipeRight(userProfile.userType, item))
    if (res?.success && res?.isMatch) {
      Alert.alert('🎉 It\'s a Match!', 'You can now start chatting.', [
        { text: 'Start Chat', onPress: () => navigation.navigate('Chat', { chatId: res.chatId }) },
        { text: 'Later' },
      ])
    } else if (userProfile.userType === 'job_seeker' && res?.success) {
      dispatch(showAlert({ type: 'success', title: 'Application Sent', message: 'Your application has been submitted.' }))
    } else if (!res?.success) {
      dispatch(showAlert({ type: 'error', title: 'Error', message: res?.error || 'Action failed' }))
    }
  }

  const moveLeft = async (item) => {
    await dispatch(swipeLeft(userProfile.userType, item))
  }

  // Swipeable card
  const SwipeCard = ({ item }) => {
    const translateX = useRef(new Animated.Value(0)).current
    const translateY = useRef(new Animated.Value(0)).current
    const rotation = useRef(new Animated.Value(0)).current
    const opacity = useRef(new Animated.Value(1)).current

    const panResponder = PanResponder.create({
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        translateX.setOffset(translateX._value)
        translateY.setOffset(translateY._value)
        translateX.setValue(0)
        translateY.setValue(0)
      },
      onPanResponderMove: (_, g) => {
        translateX.setValue(g.dx)
        translateY.setValue(g.dy)
        rotation.setValue(g.dx / 10)
      },
      onPanResponderRelease: (_, g) => {
        translateX.flattenOffset()
        translateY.flattenOffset()
        const threshold = width * 0.3
        if (Math.abs(g.dx) > threshold) {
          Animated.parallel([
            Animated.spring(translateX, { toValue: g.dx > 0 ? width : -width, useNativeDriver: true }),
            Animated.spring(opacity, { toValue: 0, useNativeDriver: true }),
          ]).start(() => {
            if (g.dx > 0) moveRight(item)
            else moveLeft(item)
          })
        } else {
          Animated.parallel([
            Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
            Animated.spring(rotation, { toValue: 0, useNativeDriver: true }),
          ]).start()
        }
      },
    })

    const animatedStyle = {
      transform: [
        { translateX },
        { translateY },
        {
          rotate: rotation.interpolate({
            inputRange: [-width / 2, 0, width / 2],
            outputRange: ['-10deg', '0deg', '10deg'],
          }),
        },
      ],
      opacity,
    }

    return (
      <Animated.View style={[styles.cardContainer, animatedStyle]} {...panResponder.panHandlers}>
        {userProfile.userType === 'job_seeker' ? <JobCard item={item} /> : <CandidateCard item={item} />}
        <Animated.View style={[styles.swipeOverlay, styles.likeOverlay, {
          opacity: translateX.interpolate({ inputRange: [0, width * 0.3], outputRange: [0, 1] }),
        }]}>
          <Text style={styles.likeText}>✓ APPLY</Text>
        </Animated.View>
        <Animated.View style={[styles.swipeOverlay, styles.passOverlay, {
          opacity: translateX.interpolate({ inputRange: [-width * 0.3, 0], outputRange: [1, 0] }),
        }]}>
          <Text style={styles.passText}>✗ PASS</Text>
        </Animated.View>
      </Animated.View>
    )
  }

  const JobCard = ({ item }) => (
    <View style={styles.cardContent}>
      <View style={styles.jobHeader}>
        <Text style={styles.jobTitle}>{item.title}</Text>
        <Text style={styles.jobCompany}>{item.company}</Text>
        <Text style={styles.jobLocation}>{item.location}</Text>
      </View>
      <ScrollView style={styles.jobDescriptionContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.jobDescription}>{item.description}</Text>
        <View style={{ marginBottom: 15 }}>
          <Text>Type: {item.jobType}</Text>
          <Text>Experience: {item.experience} level</Text>
          {!!item.salary && <Text>Salary: {item.salary}</Text>}
        </View>
        {!!item.requirements?.length && (
          <View><Text style={styles.sectionTitle}>Requirements:</Text>{item.requirements.map((r, i) => <Text key={i}>• {r}</Text>)}</View>
        )}
        {!!item.benefits?.length && (
          <View><Text style={styles.sectionTitle}>Benefits:</Text>{item.benefits.map((b, i) => <Text key={i}>• {b}</Text>)}</View>
        )}
      </ScrollView>
      <View style={styles.jobFooter}>
        <Text style={styles.jobPostedBy}>
          Posted by {item.postedBy?.name} • {item.postedBy?.userType === 'recruiter' ? '🤝 Recruiter' : '🏢 Company'}
        </Text>
      </View>
    </View>
  )

  const CandidateCard = ({ item }) => (
    <View style={styles.cardContent}>
      <View style={styles.candidateHeader}>
        <Image
          source={{ uri: item.photoURL || 'https://via.placeholder.com/80x80/CCCCCC/FFFFFF?text=User' }}
          style={styles.candidateAvatar}
        />
        <View style={styles.candidateInfo}>
          <Text style={styles.candidateName}>
            {item.profile?.firstName} {item.profile?.lastName} {item.displayName || ''}
          </Text>
          <Text style={styles.candidateLocation}>{item.profile?.location || 'Location not specified'}</Text>
        </View>
      </View>
      <ScrollView style={styles.candidateDescriptionContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.candidateBio}>{item.profile?.bio || 'No bio available'}</Text>
        {!!item.profile?.skills?.length && (
          <View style={styles.skillsSection}>
            <Text style={styles.sectionTitle}>Skills:</Text>
            <View style={styles.skillsContainer}>
              {item.profile.skills.map((s, i) => (
                <View key={i} style={styles.skillTag}><Text style={styles.skillText}>{s}</Text></View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
      <View style={styles.candidateFooter}>
        <Text style={styles.profileCompletion}>Profile: {item.isProfileComplete ? '✅ Complete' : '⚠️ Incomplete'}</Text>
      </View>
    </View>
  )

  if (!userProfile) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.loadingContainer}><Text style={styles.loadingText}>Loading...</Text></View>
      </View>
    )
  }

  const showCards = !loading && items.length > 0 && currentIndex < items.length

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.notificationButton} onPress={() => navigation.navigate('Notifications')}>
          <Text style={styles.notificationIcon}>🔔</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getScreenTitle()}</Text>
        {userProfile.userType !== 'job_seeker' ? (
          <TouchableOpacity style={styles.addButton} onPress={handlePostJob}>
            <Text style={styles.addButtonText}>+ Post Job</Text>
          </TouchableOpacity>
        ) : <View style={{ width: 90 }} />}
      </View>

      <View style={styles.cardsContainer}>
        {loading ? (
          <View style={styles.loadingContainer}><Text style={styles.loadingText}>Loading...</Text></View>
        ) : !showCards ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {userProfile.userType === 'job_seeker' ? 'No job opportunities available at the moment' : 'No candidates found'}
            </Text>
            <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}><Text style={styles.refreshButtonText}>Refresh</Text></TouchableOpacity>
          </View>
        ) : (
          <>
            {items.slice(currentIndex, currentIndex + 3).map((item) => (
              <SwipeCard key={item.id || item.uid} item={item} />
            )).reverse()}
          </>
        )}
      </View>

      {showCards && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.passButton]}
            onPress={() => moveLeft(items[currentIndex])}
          >
            <Text style={styles.actionButtonText}>✗</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.likeButton]}
            onPress={() => moveRight(items[currentIndex])}
          >
            <Text style={styles.actionButtonText}>{userProfile.userType === 'job_seeker' ? '✓' : '💌'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {items.length > 0 && (
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            {userProfile.userType === 'job_seeker' ? 'Swipe right to apply • Swipe left to pass' : 'Swipe right to show interest • Swipe left to pass'}
          </Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  notificationButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F8F9FF', alignItems: 'center', justifyContent: 'center' },
  notificationIcon: { fontSize: 18 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333333', flex: 1, textAlign: 'center' },
  addButton: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  addButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, color: '#666666' },
  cardsContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  cardContainer: {
    position: 'absolute', width: width - 40, height: '75%', backgroundColor: '#FFFFFF',
    borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
  },
  cardContent: { flex: 1, padding: 20 },
  jobHeader: { marginBottom: 10 },
  jobTitle: { fontSize: 18, fontWeight: 'bold', color: '#333333', marginBottom: 4 },
  jobCompany: { fontSize: 16, color: '#007AFF', marginBottom: 2 },
  jobLocation: { fontSize: 14, color: '#666666' },
  jobDescriptionContainer: { flex: 1, marginVertical: 15 },
  candidateHeader: { flexDirection: 'row', marginBottom: 12 },
  candidateAvatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
  candidateInfo: { flex: 1 },
  candidateName: { fontSize: 16, fontWeight: 'bold', color: '#333333', marginBottom: 2 },
  candidateLocation: { fontSize: 14, color: '#666666', marginBottom: 4 },
  candidateDescriptionContainer: { flex: 1, marginVertical: 15 },
  skillsSection: { marginTop: 15 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  skillTag: { backgroundColor: '#F0F0F0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 4 },
  skillText: { fontSize: 12, color: '#333333' },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  jobPostedBy: { fontSize: 12, color: '#666666', flex: 1 },
  candidateFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  profileCompletion: { fontSize: 12, color: '#666666', flex: 1 },
  swipeOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', borderRadius: 16 },
  likeOverlay: { backgroundColor: 'rgba(52, 199, 89, 0.8)' },
  passOverlay: { backgroundColor: 'rgba(255, 59, 48, 0.8)' },
  likeText: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', transform: [{ rotate: '-15deg' }] },
  passText: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF', transform: [{ rotate: '15deg' }] },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 60, paddingVertical: 20 },
  actionButton: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  passButton: { backgroundColor: '#FF3B30' },
  likeButton: { backgroundColor: '#34C759' },
  actionButtonText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  instructionsContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  instructionsText: { fontSize: 14, color: '#666666', textAlign: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 16, color: '#666666', textAlign: 'center' },
  refreshButton: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginTop: 15 },
  refreshButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
})

export default ExploreScreen