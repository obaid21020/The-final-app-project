import { firebase } from '@react-native-firebase/app';
import '@react-native-firebase/auth';

// Firebase is auto-initialized with google-services.json on Android
// This file provides centralized Firebase configuration and utilities

class FirebaseConfig {
  constructor() {
    this.auth = firebase.auth();
  }

  // Get current user
  getCurrentUser() {
    return this.auth.currentUser;
  }

  // Listen to auth state changes
  onAuthStateChanged(callback) {
    return this.auth.onAuthStateChanged(callback);
  }

  // Sign out
  async signOut() {
    try {
      await this.auth.signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

export default new FirebaseConfig();