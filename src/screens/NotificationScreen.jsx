import React, { useEffect } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { loadNotifications, refreshNotifications, markNotificationAsRead } from '../store/notificationsSlice'
import { selectNotifications } from '../store/store'

const NotificationScreen = ({ navigation }) => {
  const dispatch = useDispatch()
  const { items, status, refreshing } = useSelector(selectNotifications)

  useEffect(() => {
    dispatch(loadNotifications())
  }, [dispatch])

  const handleRefresh = () => {
    dispatch(refreshNotifications())
  }

  const handleNotificationPress = async (notification) => {
    await dispatch(markNotificationAsRead(notification.id))
    if (notification.type === 'match_notification' && notification.matchId) {
      navigation.navigate('Chat', { chatId: notification.chatId })
    } else if (notification.type === 'swipe_notification') {
      navigation.navigate('Explore')
    }
  }

  const getTimeAgo = (timestamp) => {
    if (!timestamp) return ''
    const now = new Date()
    const t = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const diff = Math.floor((now - t) / 1000)
    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
  }

  const renderNotificationItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.notificationItem, !item.isRead && styles.unreadNotification]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.notificationIcon}>
        <Text style={styles.iconText}>{item.type === 'match_notification' ? '🎉' : item.swipeType === 'apply' ? '💼' : '💌'}</Text>
      </View>
      <View style={styles.notificationContent}>
        <Text style={[styles.notificationText, !item.isRead && styles.unreadText]}>
          {item.type === 'match_notification'
            ? `🎉 It's a match with ${item.fromUserName || 'Someone'}! You can now start chatting.`
            : item.swipeType === 'apply'
            ? `${item.fromUserName || 'Someone'} applied to your job posting.`
            : `${item.fromUserName || 'Someone'} showed interest in your profile.`}
        </Text>
        <Text style={styles.notificationTime}>{getTimeAgo(item.createdAt)}</Text>
      </View>
      {!item.isRead && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  )

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>🔔</Text>
      <Text style={styles.emptyStateTitle}>No notifications yet</Text>
      <Text style={styles.emptyStateSubtitle}>You’ll see new activity here</Text>
    </View>
  )

  const renderLoadingState = () => (
    <View style={styles.emptyState}>
      <ActivityIndicator size="large" color="#4A90E2" />
      <Text style={styles.emptyStateTitle}>Loading notifications...</Text>
    </View>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.placeholder} />
      </View>

      {status === 'loading' ? (
        renderLoadingState()
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderNotificationItem}
          style={styles.notificationsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmptyState}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        />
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
  backButton: { fontSize: 16, color: '#4A90E2', fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333333' },
  placeholder: { width: 50 },
  notificationsList: { flex: 1 },
  notificationItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F5F5F5', backgroundColor: '#FFFFFF',
  },
  unreadNotification: { backgroundColor: '#F8F9FF' },
  notificationIcon: {
    width: 50, height: 50, borderRadius: 25, backgroundColor: '#F0F0F0',
    alignItems: 'center', justifyContent: 'center', marginRight: 15,
  },
  iconText: { fontSize: 24 },
  notificationContent: { flex: 1 },
  notificationText: { fontSize: 14, color: '#666666', lineHeight: 20, marginBottom: 4 },
  unreadText: { color: '#333333', fontWeight: '500' },
  notificationTime: { fontSize: 12, color: '#999999' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4A90E2', marginLeft: 10 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  emptyStateIcon: { fontSize: 48, marginBottom: 20 },
  emptyStateTitle: { fontSize: 18, fontWeight: 'bold', color: '#333333', marginBottom: 10, textAlign: 'center' },
  emptyStateSubtitle: { fontSize: 14, color: '#666666', textAlign: 'center', lineHeight: 20 },
})

export default NotificationScreen