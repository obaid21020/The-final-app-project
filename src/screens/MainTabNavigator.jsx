import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { View, Text } from 'react-native'

// Screens
import ProfileScreen from './ProfileScreen'
import EditProfileScreen from './EditProfileScreen'
import MessagingScreen from './MessagingScreen'
import SearchScreen from './SearchScreen'
import ExploreScreen from './ExploreScreen'

const Tab = createBottomTabNavigator()
const ProfileStack = createNativeStackNavigator()

// Simple emoji icon until vector icons are added
const TabIcon = ({ name, focused }) => {
  const icons = {
    Profile: '👤',
    Messages: '💬',
    Search: '🔍',
    Explore: '🌟',
  }
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.6, marginBottom: 2 }}>
        {icons[name]}
      </Text>
    </View>
  )
}

// Nested stack for the Profile tab so EditProfile is handled locally
function ProfileStackNavigator({ user, userProfile, onSignOut }) {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="ProfileHome">
        {(props) => (
          <ProfileScreen
            {...props}
            user={user}
            userProfile={userProfile}
            onSignOut={onSignOut}
          />
        )}
      </ProfileStack.Screen>

      {/* Route name matches what ProfileScreen.navigate('EditProfile') expects */}
      <ProfileStack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ headerShown: false }}
      />
    </ProfileStack.Navigator>
  )
}

export default function MainTabNavigator({ user, userProfile, onSignOut }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500', marginTop: -2 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Explore" options={{ tabBarLabel: 'Explore' }}>
        {(props) => <ExploreScreen {...props} user={user} userProfile={userProfile} />}
      </Tab.Screen>

      <Tab.Screen name="Search" options={{ tabBarLabel: 'Search' }}>
        {(props) => <SearchScreen {...props} user={user} userProfile={userProfile} />}
      </Tab.Screen>

      <Tab.Screen name="Messages" options={{ tabBarLabel: 'Messages' }}>
        {(props) => <MessagingScreen {...props} user={user} userProfile={userProfile} />}
      </Tab.Screen>

      <Tab.Screen name="Profile" options={{ tabBarLabel: 'Profile' }}>
        {(props) => (
          <ProfileStackNavigator
            {...props}
            user={user}
            userProfile={userProfile}
            onSignOut={onSignOut}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  )
}