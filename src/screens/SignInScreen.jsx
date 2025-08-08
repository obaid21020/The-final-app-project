import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Text,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const SignInScreen = ({ onEmailSignIn, onGoogleSignIn, onTroubleSignIn, onBackPress }) => {
  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      
      {/* Background Image */}
      <Image
        source={require('../images/SignInScreen1/BackGround.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={onBackPress}
        activeOpacity={0.8}
      >
        <Image
          source={require('../images/SignInScreen1/BackButton.png')}
          style={styles.backButtonImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
      
      {/* App Name in Center */}
      <View style={styles.centerContainer}>
        <Text style={styles.appNameText}>TalentTap</Text>
      </View>
      
      {/* Bottom Sign In Buttons Container */}
      <View style={styles.bottomContainer}>
        {/* Email Sign In Button */}
        <TouchableOpacity 
          style={styles.signInButton} 
          onPress={onEmailSignIn}
          activeOpacity={0.8}
        >
          <Image
            source={require('../images/SignInScreen1/EmailSignInButton.png')}
            style={styles.buttonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
        
        {/* Google Sign In Button - Temporarily Disabled */}
        <TouchableOpacity 
          style={[styles.signInButton, { opacity: 0.5 }]} 
          onPress={onGoogleSignIn}
          activeOpacity={0.8}
        >
          <Image
            source={require('../images/SignInScreen1/GoogleSignInButton.png')}
            style={styles.buttonImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
        
        {/* Trouble Signing In Text */}
        <TouchableOpacity 
          style={styles.troubleTextButton} 
          onPress={onTroubleSignIn}
          activeOpacity={0.7}
        >
          <Text style={styles.troubleText}>Trouble Signing In?</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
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
  backButtonImage: {
    width: 24,
    height: 24,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appNameText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    fontFamily: 'System',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  bottomContainer: {
    paddingHorizontal: 40,
    paddingBottom: 50,
    alignItems: 'center',
  },
  signInButton: {
    marginVertical: 10,
    width: '100%',
    maxWidth: 300,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonImage: {
    width: '100%',
    height: '100%',
  },
  troubleTextButton: {
    marginTop: 20,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  troubleText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.8,
    textDecorationLine: 'underline',
  },
});

export default SignInScreen;