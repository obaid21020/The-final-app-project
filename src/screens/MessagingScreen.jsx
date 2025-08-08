import React, { useEffect } from 'react'
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, StatusBar, RefreshControl,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { selectMessaging } from '../store/store'
import { loadMatches, setSearchText } from '../store/messagingSlice'

const MessagingScreen = () => {
  const dispatch = useDispatch()
  const { filtered, searchText, status } = useSelector(selectMessaging)

  useEffect(() => {
    dispatch(loadMatches())
  }, [dispatch])

  const onRefresh = () => dispatch(loadMatches())

  const renderConversationItem = ({ item }) => (
    <TouchableOpacity style={styles.conversationItem}>
      <View style={styles.avatarContainer}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        {item.online && <View style={styles.onlineIndicator} />}
      </View>

      <View style={styles.conversationContent}>
        <View style={styles.conversationHeader}>
          <Text style={styles.conversationName}>{item.name}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>

        <View style={styles.messageRow}>
          <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage}</Text>
          {!!item.unreadCount && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadCount}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  )

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>
        {status === 'loading' ? 'Loading matches...' : 'No matches yet'}
      </Text>
      {status !== 'loading' && (
        <Text style={styles.emptyStateSubtitle}>Start swiping and your matches will appear here</Text>
      )}
    </View>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.newMessageButton}>
          <Text style={styles.newMessageText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search conversations..."
          value={searchText}
          onChangeText={(t) => dispatch(setSearchText(t))}
          placeholderTextColor="#999999"
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderConversationItem}
        style={styles.conversationsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        refreshControl={<RefreshControl refreshing={status === 'loading'} onRefresh={onRefresh} />}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
  },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333333' },
  newMessageButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' },
  newMessageText: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  searchContainer: { paddingHorizontal: 20, paddingVertical: 15 },
  searchInput: {
    height: 40, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 20, paddingHorizontal: 15, fontSize: 16, backgroundColor: '#F8F8F8',
  },
  conversationsList: { flex: 1 },
  conversationItem: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  avatarContainer: { position: 'relative' },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15 },
  onlineIndicator: { position: 'absolute', bottom: 2, right: 17, width: 12, height: 12, borderRadius: 6, backgroundColor: '#4CAF50', borderWidth: 2, borderColor: '#FFFFFF' },
  conversationContent: { flex: 1, justifyContent: 'center' },
  conversationHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  conversationName: { fontSize: 16, fontWeight: '600', color: '#333333' },
  timestamp: { fontSize: 12, color: '#999999' },
  messageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, color: '#666666', flex: 1, marginRight: 10 },
  unreadBadge: { backgroundColor: '#007AFF', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  unreadCount: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyStateTitle: { fontSize: 20, fontWeight: 'bold', color: '#333333', marginBottom: 10 },
  emptyStateSubtitle: { fontSize: 16, color: '#666666', textAlign: 'center', lineHeight: 24 },
})

export default MessagingScreen