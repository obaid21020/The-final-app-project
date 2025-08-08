import React, { useMemo, useState } from 'react'
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

// Selectors and thunks from your Redux store
import { selectAuth } from '../store/store'
import { signInWithEmail, signUpWithEmail, resetPassword } from '../store/authSlice'
import { showAlert } from '../store/uiSlice'

const { width, height } = Dimensions.get('window')

export default function EmailAuthScreen({ isSignUp = false, onBackPress }) {
  const dispatch = useDispatch()
  const authState = useSelector(selectAuth) || {}
  const { authStatus } = authState

  // Treat redux "loading" as screen-level loading
  const loading = useMemo(() => authStatus === 'loading', [authStatus])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [fieldErrors, setFieldErrors] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })

  const validateFields = () => {
    const errors = { email: '', password: '', confirmPassword: '' }
    let hasErrors = false

    // Email validation
    if (!email.trim()) {
      errors.email = 'Email is required'
      hasErrors = true
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address'
      hasErrors = true
    }

    // Password validation
    if (!password.trim()) {
      errors.password = 'Password is required'
      hasErrors = true
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long'
      hasErrors = true
    }

    // Confirm password (sign up only)
    if (isSignUp) {
      if (!confirmPassword.trim()) {
        errors.confirmPassword = 'Please confirm your password'
        hasErrors = true
      } else if (password !== confirmPassword) {
        errors.confirmPassword = 'Passwords do not match'
        hasErrors = true
      }
    }

    setFieldErrors(errors)
    return !hasErrors
  }

  const handleAuth = async () => {
    // Clear prior field errors
    setFieldErrors({ email: '', password: '', confirmPassword: '' })

    if (!validateFields()) {
      // Also surface a global alert for better UX
      dispatch(
        showAlert({
          type: 'error',
          title: 'Invalid form',
          message: 'Please correct the highlighted fields.',
        })
      )
      return
    }

    const payload = { email: email.trim(), password }

    if (isSignUp) {
      // signUpWithEmail thunk will set screen to "userType" and show a success alert
      await dispatch(signUpWithEmail(payload))
    } else {
      // signInWithEmail thunk will route to "home" or "userType" and show alerts on success/failure
      await dispatch(signInWithEmail(payload))
    }
  }

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      dispatch(
        showAlert({
          type: 'warning',
          title: 'Email required',
          message: 'Please enter your email address first.',
        })
      )
      return
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      dispatch(
        showAlert({
          type: 'error',
          title: 'Invalid email',
          message: 'Please enter a valid email address.',
        })
      )
      return
    }

    await dispatch(resetPassword(email.trim()))
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* Background Image */}
      <Image
        source={require('../images/SignInScreen1/BackGround.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={onBackPress} activeOpacity={0.8}>
        <Image
          source={require('../images/SignInScreen1/BackButton.png')}
          style={styles.backButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.titleText}>{isSignUp ? 'Create Account' : 'Welcome Back'}</Text>
          <Text style={styles.subtitleText}>
            {isSignUp ? 'Sign up to get started' : 'Sign in to continue'}
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={[styles.textInput, fieldErrors.email ? styles.textInputError : null]}
              placeholder="Enter your email"
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={email}
              onChangeText={(text) => {
                setEmail(text)
                if (fieldErrors.email) setFieldErrors((e) => ({ ...e, email: '' }))
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
            {!!fieldErrors.email && <Text style={styles.errorText}>{fieldErrors.email}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={[styles.textInput, fieldErrors.password ? styles.textInputError : null]}
              placeholder="Enter your password"
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={password}
              onChangeText={(text) => {
                setPassword(text)
                if (fieldErrors.password) setFieldErrors((e) => ({ ...e, password: '' }))
              }}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />
            {!!fieldErrors.password && <Text style={styles.errorText}>{fieldErrors.password}</Text>}
          </View>

          {isSignUp && (
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <TextInput
                style={[
                  styles.textInput,
                  fieldErrors.confirmPassword ? styles.textInputError : null,
                ]}
                placeholder="Confirm your password"
                placeholderTextColor="rgba(255, 255, 255, 0.6)"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text)
                  if (fieldErrors.confirmPassword)
                    setFieldErrors((e) => ({ ...e, confirmPassword: '' }))
                }}
                secureTextEntry
                autoCapitalize="none"
                editable={!loading}
              />
              {!!fieldErrors.confirmPassword && (
                <Text style={styles.errorText}>{fieldErrors.confirmPassword}</Text>
              )}
            </View>
          )}

          {/* Auth Button */}
          <TouchableOpacity
            style={[styles.authButton, loading && styles.authButtonDisabled]}
            onPress={handleAuth}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.authButtonText}>
              {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Forgot Password (Sign-in only) */}
          {!isSignUp && (
            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={handleForgotPassword}
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  backgroundImage: {
    position: 'absolute',
    width: width,
    height: height,
    top: 0,
    left: 0,
  },
  backButton: {
    position: 'absolute',
    top: StatusBar.currentHeight + 20 || 50,
    left: 20,
    zIndex: 2,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonImage: { width: 24, height: 24 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingTop: 100,
    paddingBottom: 50,
  },
  titleContainer: { alignItems: 'center', marginBottom: 40 },
  titleText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitleText: { fontSize: 16, color: '#FFFFFF', textAlign: 'center', opacity: 0.8 },
  formContainer: { width: '100%' },
  inputContainer: { marginBottom: 20 },
  inputLabel: { fontSize: 16, color: '#FFFFFF', marginBottom: 8, fontWeight: '500' },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'System',
  },
  textInputError: { borderColor: '#FF3B30', borderWidth: 2 },
  errorText: { color: '#FF3B30', fontSize: 14, marginTop: 5, fontWeight: '500' },
  authButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  authButtonDisabled: { opacity: 0.6 },
  authButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', fontFamily: 'System' },
  forgotPasswordButton: { alignItems: 'center', marginTop: 20, paddingVertical: 10 },
  forgotPasswordText: { color: '#FFFFFF', fontSize: 16, opacity: 0.8, textDecorationLine: 'underline' },
})