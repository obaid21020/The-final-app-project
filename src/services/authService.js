import auth from '@react-native-firebase/auth';

class AuthService {
  constructor() {
    // Google Sign-In temporarily disabled
  }

  // Email/Password Sign Up
  async signUpWithEmail(email, password) {
    try {
      const userCredential = await auth().createUserWithEmailAndPassword(email, password);
      return {
        success: true,
        user: userCredential.user,
        message: 'Account created successfully!'
      };
    } catch (error) {
      return {
        success: false,
        error: this.getErrorMessage(error.code),
        code: error.code
      };
    }
  }

  // Email/Password Sign In
  async signInWithEmail(email, password) {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(email, password);
      return {
        success: true,
        user: userCredential.user,
        message: 'Welcome back!'
      };
    } catch (error) {
      return {
        success: false,
        error: this.getErrorMessage(error.code),
        code: error.code
      };
    }
  }

  // Google Sign In - Temporarily Disabled
  async signInWithGoogle() {
    return {
      success: false,
      error: 'Google Sign-In is temporarily disabled. Please use Email Sign-In.',
      code: 'temporarily_disabled'
    };
  }

  // Sign Out
  async signOut() {
    try {
      console.log('Starting sign out process...'); // Debug log
      
      // Sign out from Firebase first
      await auth().signOut();
      console.log('Firebase sign out successful'); // Debug log
      
      // Google sign out disabled (no longer using Google Sign-In)
      
      return {
        success: true,
        message: 'Signed out successfully'
      };
    } catch (error) {
      console.error('Sign out error:', error); // Debug log
      return {
        success: false,
        error: error.message || 'Failed to sign out',
        code: error.code
      };
    }
  }

  // Send Password Reset Email
  async resetPassword(email) {
    try {
      await auth().sendPasswordResetEmail(email);
      return {
        success: true,
        message: 'Password reset email sent!'
      };
    } catch (error) {
      return {
        success: false,
        error: this.getErrorMessage(error.code),
        code: error.code
      };
    }
  }

  // Get current user
  getCurrentUser() {
    return auth().currentUser;
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return auth().onAuthStateChanged(callback);
  }

  // Helper method to get user-friendly error messages
  getErrorMessage(errorCode) {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email address is already registered. Please sign in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/user-not-found':
        return 'No account found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/invalid-credential':
        return 'Invalid email or password. Please check your credentials.';
      default:
        return 'An error occurred. Please try again.';
    }
  }
}

export default new AuthService();