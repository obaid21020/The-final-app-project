/**
 * TalentTap V1 - Main App with Redux
 * @format
 */

import React, { useEffect } from 'react'
import { View, StyleSheet, Alert, Text } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider, useDispatch, useSelector } from 'react-redux'

// Keep imports from store for store and selectors
import { store, selectAuth, selectUI } from './src/store/store'

// Screens
import WelcomeScreen from './src/screens/WelcomeScreen.jsx'
import SignInScreen from './src/screens/SignInScreen.jsx'
import SignUpScreen from './src/screens/SignUpScreen.jsx'
import EmailAuthScreen from './src/screens/EmailAuthScreen.jsx'
import MainTabNavigator from './src/screens/MainTabNavigator.jsx'
import LoadingScreen from './src/screens/LoadingScreen.jsx'
import CustomAlert from './src/components/CustomAlert.jsx'

 const logComp = (label, Comp) => {
   console.log(label, {
     typeof: typeof Comp,
     name: Comp?.name,
     keys: Comp && typeof Comp === 'object' ? Object.keys(Comp) : undefined,
   })
 }
import UserTypeScreen from './src/screens/UserTypeScreen.jsx'

// Thunks
import { startAuthListener, signOutUser, createUserProfile } from './src/store/authSlice'

import * as uiActions from './src/store/uiSlice'

function AppInner() {
logComp('CustomAlert', CustomAlert)

  const dispatch = useDispatch()

  // Defensive selectors to avoid destructuring undefined
  const uiState = useSelector(selectUI) || {}
  const authState = useSelector(selectAuth) || {}

  const currentScreen = uiState.currentScreen || 'welcome'
  const alert = uiState.alert || { visible: false }
  const { user, profile, checkingAuth } = authState
  
useEffect(() => {
   console.log('App mounted: starting auth listener')
   dispatch(startAuthListener())
 }, [dispatch])

  if (checkingAuth) {
    return <LoadingScreen message="Initializing..." />
  }

  const handleGoToSignIn = () => dispatch(uiActions.setScreen('signin'))
  const handleGoToSignUp = () => dispatch(uiActions.setScreen('signup'))
  const handleEmailSignIn = () => dispatch(uiActions.setScreen('emailSignIn'))
  const handleEmailSignUp = () => dispatch(uiActions.setScreen('emailSignUp'))
  const handleGoogleSignIn = () =>
    dispatch(
      uiActions.showAlert({
        type: 'info',
        title: 'Google Sign-In Temporarily Disabled',
        message: 'Google Sign-In has been temporarily disabled. Please use Email Sign-In instead.',
      })
    )
  const handleTroubleSignIn = () => {
    Alert.alert(
      'Forgot Password?',
      'Go to Email Sign In screen and use the "Forgot Password?" link to reset your password.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Go to Email Sign In', onPress: () => dispatch(uiActions.setScreen('emailSignIn')) },
      ]
    )
  }
  const handleSignInInstead = () => dispatch(uiActions.setScreen('signin'))
  const handleUserTypeSelect = async (userType) => {
    if (!user) {
      dispatch(uiActions.showAlert({ type: 'error', title: 'Error', message: 'No authenticated user found' }))
      return
    }
    await dispatch(createUserProfile(userType.id))
  }
  const handleBackPress = () => {
    switch (currentScreen) {
      case 'signin':
        dispatch(uiActions.setScreen('welcome'))
        break
      case 'signup':
        dispatch(uiActions.setScreen('welcome'))
        break
      case 'emailSignIn':
        dispatch(uiActions.setScreen('signin'))
        break
      case 'emailSignUp':
        dispatch(uiActions.setScreen('signup'))
        break
      case 'userType':
        Alert.alert('Complete Setup', 'Please select your role to continue using TalentTap.', [{ text: 'OK' }])
        break
      case 'welcome':
        Alert.alert('Exit App', 'Do you want to exit?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Exit', onPress: () => {} },
        ])
        break
      default:
        dispatch(uiActions.setScreen('welcome'))
    }
  }
  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => dispatch(signOutUser()) },
    ])
  }

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onSignIn={handleGoToSignIn} onSignUp={handleGoToSignUp} />
      case 'signin':
              console.log('Rendering SignInScreen, typeof =', typeof SignInScreen)
              if (typeof SignInScreen !== 'function') {
                console.error('SignInScreen is invalid:', SignInScreen)
                return <View><Text>Error: SignInScreen not found or invalid</Text></View>
              }
        return (
          <SignInScreen
            onEmailSignIn={handleEmailSignIn}
            onGoogleSignIn={handleGoogleSignIn}
            onTroubleSignIn={handleTroubleSignIn}
            onBackPress={handleBackPress}
          />
        )
      case 'signup':
       console.log('Rendering SignUpScreen, typeof =', typeof SignUpScreen)
       if (typeof SignUpScreen !== 'function') {
         console.error('SignUpScreen is invalid:', SignUpScreen)
         return <View><Text>Error: SignUpScreen not found or invalid</Text></View>
       }
        return (
          <SignUpScreen
            onEmailSignUp={handleEmailSignUp}
            onGoogleSignUp={handleGoogleSignIn}
            onSignInInstead={handleSignInInstead}
            onBackPress={handleBackPress}
    />
        )
      case 'emailSignIn':
        return <EmailAuthScreen isSignUp={false} onBackPress={handleBackPress} />
      case 'emailSignUp':
        return <EmailAuthScreen isSignUp={true} onBackPress={handleBackPress} />
      case 'userType':
        return <UserTypeScreen onUserTypeSelect={handleUserTypeSelect} onBackPress={handleBackPress} />
      case 'home':
        return <MainTabNavigator user={user} userProfile={profile} onSignOut={handleSignOut} />
      default:
        return <WelcomeScreen onSignIn={handleGoToSignIn} onSignUp={handleGoToSignUp} />
    }
  }

  if (currentScreen === 'home') {
    return (
      <SafeAreaProvider>
        <NavigationContainer>
          <View style={styles.container}>
            {renderCurrentScreen()}
            {typeof CustomAlert === 'function' ? (
               <CustomAlert
                 visible={alert.visible}
                 type={alert.type}
                 title={alert.title}
                 message={alert.message}
                 onDismiss={() => dispatch(uiActions.hideAlert())}
               />
             ) : (
               <View />
             )}
          </View>
        </NavigationContainer>
      </SafeAreaProvider>
    )
  }

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        {renderCurrentScreen()}
        <CustomAlert
          visible={alert.visible}
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onDismiss={() => dispatch(uiActions.hideAlert())}
        />
      </View>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
})

export default function App() {
  return (
    <Provider store={store}>
      <AppInner />
    </Provider>
  )
}