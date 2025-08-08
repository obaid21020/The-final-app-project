import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';

const CustomAlert = ({ 
  visible, 
  type = 'error', // 'error', 'success', 'warning'
  title, 
  message, 
  onDismiss,
  autoHide = true,
  duration = 4000 
}) => {
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Slide in and fade in
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      if (autoHide) {
        const timer = setTimeout(() => {
          hideAlert();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      hideAlert();
    }
  }, [visible]);

  const hideAlert = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onDismiss) onDismiss();
    });
  };

  const getAlertStyle = () => {
    switch (type) {
      case 'success':
        return styles.successAlert;
      case 'warning':
        return styles.warningAlert;
      case 'error':
      default:
        return styles.errorAlert;
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'success':
        return '#FFFFFF';
      case 'warning':
        return '#000000';
      case 'error':
      default:
        return '#FFFFFF';
    }
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        getAlertStyle(),
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.alertContent}
        onPress={hideAlert}
        activeOpacity={0.9}
      >
        {title && (
          <Text style={[styles.title, { color: getTextColor() }]}>
            {title}
          </Text>
        )}
        <Text style={[styles.message, { color: getTextColor() }]}>
          {message}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    zIndex: 1000,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  errorAlert: {
    backgroundColor: '#FF3B30',
    borderLeftWidth: 4,
    borderLeftColor: '#D70015',
  },
  successAlert: {
    backgroundColor: '#34C759',
    borderLeftWidth: 4,
    borderLeftColor: '#28A745',
  },
  warningAlert: {
    backgroundColor: '#FFCC02',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9500',
  },
  alertContent: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default CustomAlert;