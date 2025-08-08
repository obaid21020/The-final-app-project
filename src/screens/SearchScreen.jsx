import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Image, StatusBar, ScrollView, Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux'
import { selectSearch } from '../store/store'
import { setSearchText, setActiveCategory, setResults, clearSearch } from '../store/searchSlice'

const { width } = Dimensions.get('window');

const mockUsers = [
  { id: '1', name: 'Sarah Johnson', title: 'Senior UI/UX Designer', company: 'Google', location: 'San Francisco, CA', avatar: 'https://via.placeholder.com/60x60/4A90E2/FFFFFF?text=SJ', skills: ['UI Design', 'Figma', 'Prototyping'], connections: 500 },
  { id: '2', name: 'Michael Chen', title: 'Full Stack Developer', company: 'Microsoft', location: 'Seattle, WA', avatar: 'https://via.placeholder.com/60x60/FF6B6B/FFFFFF?text=MC', skills: ['React', 'Node.js', 'Python'], connections: 320 },
  { id: '3', name: 'Emily Rodriguez', title: 'Product Manager', company: 'Apple', location: 'Cupertino, CA', avatar: 'https://via.placeholder.com/60x60/50C878/FFFFFF?text=ER', skills: ['Product Strategy', 'Analytics', 'Leadership'], connections: 750 },
]

const mockJobs = [
  { id: '1', title: 'Senior React Developer', company: 'TechCorp', location: 'Remote', salary: '$120k - $150k', type: 'Full-time', posted: '2 days ago', logo: 'https://via.placeholder.com/50x50/9B59B6/FFFFFF?text=TC' },
  { id: '2', title: 'UX Designer', company: 'Design Studio', location: 'New York, NY', salary: '$90k - $110k', type: 'Full-time', posted: '1 week ago', logo: 'https://via.placeholder.com/50x50/FF9500/FFFFFF?text=DS' },
]

const searchCategories = [
  { id: '1', name: 'People', icon: '👥' },
  { id: '2', name: 'Jobs', icon: '💼' },
  { id: '3', name: 'Companies', icon: '🏢' },
  { id: '4', name: 'Skills', icon: '⚡' },
]

const popularSearches = [
  'React Developer',
  'UI/UX Designer',
  'Product Manager',
  'Data Scientist',
  'Frontend Developer',
  'Marketing Manager',
]

const SearchScreen = () => {
  const dispatch = useDispatch()
  const { searchText, activeCategory, results, isSearching } = useSelector(selectSearch)

  const handleSearch = (text) => {
    dispatch(setSearchText(text))
    if (!text.trim()) {
      dispatch(setResults([]))
      return
    }
    setTimeout(() => {
      if (activeCategory === 'People') {
        const filtered = mockUsers.filter(
          (u) =>
            u.name.toLowerCase().includes(text.toLowerCase()) ||
            u.title.toLowerCase().includes(text.toLowerCase()) ||
            u.company.toLowerCase().includes(text.toLowerCase())
        )
        dispatch(setResults(filtered))
      } else if (activeCategory === 'Jobs') {
        const filtered = mockJobs.filter(
          (j) =>
            j.title.toLowerCase().includes(text.toLowerCase()) ||
            j.company.toLowerCase().includes(text.toLowerCase())
        )
        dispatch(setResults(filtered))
      } else {
        // For now, other categories return empty
        dispatch(setResults([]))
      }
    }, 300)
  }

  const renderUserItem = ({ item }) => (
    <TouchableOpacity style={styles.userItem}>
      <Image source={{ uri: item.avatar }} style={styles.userAvatar} />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userTitle}>{item.title}</Text>
        <Text style={styles.userCompany}>{item.company} • {item.location}</Text>
        <View style={styles.skillsContainer}>
          {item.skills.slice(0, 3).map((skill, index) => (
            <View key={index} style={styles.skillTag}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
        </View>
      </View>
      <TouchableOpacity style={styles.connectButton}>
        <Text style={styles.connectButtonText}>Connect</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  )

  const renderJobItem = ({ item }) => (
    <TouchableOpacity style={styles.jobItem}>
      <Image source={{ uri: item.logo }} style={styles.companyLogo} />
      <View style={styles.jobInfo}>
        <Text style={styles.jobTitle}>{item.title}</Text>
        <Text style={styles.jobCompany}>{item.company}</Text>
        <Text style={styles.jobDetails}>{item.location} • {item.type}</Text>
        <Text style={styles.jobSalary}>{item.salary}</Text>
        <Text style={styles.jobPosted}>{item.posted}</Text>
      </View>
    </TouchableOpacity>
  )

  const renderCategoryButton = (category) => (
    <TouchableOpacity
      key={category.id}
      style={[styles.categoryButton, activeCategory === category.name && styles.activeCategoryButton]}
      onPress={() => dispatch(setActiveCategory(category.name))}
    >
      <Text style={styles.categoryIcon}>{category.icon}</Text>
      <Text style={[styles.categoryText, activeCategory === category.name && styles.activeCategoryText]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  )

  const renderPopularSearch = (search, index) => (
    <TouchableOpacity key={index} style={styles.popularSearchItem} onPress={() => handleSearch(search)}>
      <Text style={styles.popularSearchText}>{search}</Text>
    </TouchableOpacity>
  )

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View className="header" style={styles.header}>
        <Text style={styles.headerTitle}>Search</Text>
      </View>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search people, jobs, companies..."
          value={searchText}
          onChangeText={handleSearch}
          placeholderTextColor="#999999"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer} contentContainerStyle={styles.categoriesContent}>
        {searchCategories.map(renderCategoryButton)}
      </ScrollView>
      {isSearching && results.length > 0 ? (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={activeCategory === 'People' ? renderUserItem : renderJobItem}
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
        />
      ) : isSearching && results.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No results found</Text>
          <Text style={styles.emptyStateSubtitle}>
            Try adjusting your search terms or browse popular searches below
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.popularContainer}>
          <Text style={styles.popularTitle}>Popular Searches</Text>
          <View style={styles.popularSearches}>
            {popularSearches.map(renderPopularSearch)}
          </View>
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333333' },
  searchContainer: { paddingHorizontal: 20, paddingVertical: 15 },
  searchInput: { height: 45, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 25, paddingHorizontal: 20, fontSize: 16, backgroundColor: '#F8F8F8' },
  categoriesContainer: { maxHeight: 60 },
  categoriesContent: { paddingHorizontal: 20, paddingVertical: 10 },
  categoryButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, backgroundColor: '#F8F8F8', marginRight: 10 },
  activeCategoryButton: { backgroundColor: '#007AFF' },
  categoryIcon: { fontSize: 16, marginRight: 5 },
  categoryText: { fontSize: 14, color: '#666666', fontWeight: '500' },
  activeCategoryText: { color: '#FFFFFF' },
  resultsList: { flex: 1, paddingHorizontal: 20 },
  userItem: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0', alignItems: 'flex-start' },
  userAvatar: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '600', color: '#333333', marginBottom: 2 },
  userTitle: { fontSize: 14, color: '#666666', marginBottom: 2 },
  userCompany: { fontSize: 12, color: '#999999', marginBottom: 8 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  skillTag: { backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginRight: 6, marginBottom: 4 },
  skillText: { fontSize: 11, color: '#1976D2', fontWeight: '500' },
  connectButton: { backgroundColor: '#007AFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginTop: 5 },
  connectButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  jobItem: { flexDirection: 'row', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  companyLogo: { width: 50, height: 50, borderRadius: 8, marginRight: 15 },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 16, fontWeight: '600', color: '#333333', marginBottom: 4 },
  jobCompany: { fontSize: 14, color: '#666666', marginBottom: 2 },
  jobDetails: { fontSize: 12, color: '#999999', marginBottom: 4 },
  jobSalary: { fontSize: 14, color: '#4CAF50', fontWeight: '600', marginBottom: 2 },
  jobPosted: { fontSize: 12, color: '#999999' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyStateTitle: { fontSize: 20, fontWeight: 'bold', color: '#333333', marginBottom: 10 },
  emptyStateSubtitle: { fontSize: 16, color: '#666666', textAlign: 'center', lineHeight: 24 },
  popularContainer: { flex: 1, paddingHorizontal: 20 },
  popularTitle: { fontSize: 18, fontWeight: '600', color: '#333333', marginBottom: 15, marginTop: 10 },
  popularSearches: { flexDirection: 'row', flexWrap: 'wrap' },
  popularSearchItem: { backgroundColor: '#F8F8F8', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, marginRight: 10, marginBottom: 10 },
  popularSearchText: { fontSize: 14, color: '#666666' },
})

export default SearchScreen