import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { auth, db } from "../../api/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";
import * as LocalAuthentication from 'expo-local-authentication';


export default function LoginVaultId({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your vault email");
      return false;
    }

    if (!validateEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address");
      return false;
    }

    if (!pass) {
      Alert.alert("Error", "Please enter your vault password");
      return false;
    }

    return true;
  };

  const loginVault = async () => {
    if (!validateForm()) return;

    if (loginAttempts >= 3) {
      Alert.alert(
        "Security Alert", 
        "Too many failed attempts. Please wait before trying again or contact support.",
        [
          { text: "OK" },
          { text: "Contact Support", onPress: () => console.log("Contact support") }
        ]
      );
      return;
    }

    if (!auth.currentUser) {
      Alert.alert("Error", "Please login to your account first!");
      return;
    }

    setIsLoading(true);
    try {
      const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
      
      if (!snap.exists() || !snap.data().vault) {
        Alert.alert(
          "No Vault Found", 
          "No vault exists for this account. Would you like to create one?",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Create Vault", onPress: () => navigation.navigate("CreateVaultId") }
          ]
        );
        return;
      }

      const vault = snap.data().vault;
      
      if (vault.email === email && bcrypt.compareSync(pass, vault.password)) {
        Alert.alert(
          "Vault Access Granted", 
          "Welcome to your secure health vault!",
          [
            {
              text: "Enter Vault",
              onPress: () => navigation.navigate("VaultDashboard")
            }
          ]
        );
        setLoginAttempts(0); // Reset attempts on success
      } else {
        setLoginAttempts(prev => prev + 1);
        Alert.alert(
          "Access Denied", 
          `Invalid vault credentials. ${3 - loginAttempts - 1} attempts remaining.`
        );
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to access vault. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const handleBiometricAuth = async () => {
  try {
    // Check if biometric hardware available
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) {
      Alert.alert('Error', 'Biometric authentication not supported on this device');
      return;
    }

    // Check if user has enrolled biometrics
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!enrolled) {
      Alert.alert('Error', 'No biometric records found. Please set up in your device settings.');
      return;
    }

    // Authenticate
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate with Fingerprint',
      fallbackLabel: 'Use Passcode',
      disableDeviceFallback: false,
    });

    if (result.success) {
      navigation.navigate("VaultDashboard");
      Alert.alert('Success', 'You are authenticated!');
      // Yaha tu login ya next step ka code laga
    } else {
      Alert.alert('Failed', 'Authentication failed');
    }
  } catch (err) {
    console.log(err);
  }
};


  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />
      <LinearGradient
        colors={['#2E8B57', '#20B2AA', '#48CAE4']}
        style={styles.gradient}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header Section */}
            <View style={styles.headerContainer}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="arrow-back" size={24} color="#fff" />
              </TouchableOpacity>
              
              <View style={styles.logoContainer}>
                <View style={styles.vaultIcon}>
                  <Ionicons name="shield" size={50} color="#fff" />
                  <View style={styles.keyIcon}>
                    <Ionicons name="key" size={16} color="#2E8B57" />
                  </View>
                </View>
              </View>
              
              <Text style={styles.welcomeText}>Access Your Vault</Text>
              <Text style={styles.subtitleText}>
                Enter your vault credentials to access your secure health records
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.formContainer}>
              <View style={styles.formHeader}>
                <Ionicons name="lock-open" size={24} color="#2E8B57" />
                <Text style={styles.formTitle}>Vault Authentication</Text>
              </View>
              
              <Text style={styles.formDescription}>
                Your vault credentials are separate from your account login for enhanced security.
              </Text>

              {/* Security Status */}
              <View style={styles.securityStatus}>
                <View style={styles.statusIndicator}>
                  <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
                  <Text style={styles.statusText}>Secure Connection Active</Text>
                </View>
                {loginAttempts > 0 && (
                  <View style={styles.attemptsWarning}>
                    <Ionicons name="warning" size={16} color="#FF6B6B" />
                    <Text style={styles.attemptsText}>
                      {loginAttempts} failed attempt{loginAttempts > 1 ? 's' : ''}
                    </Text>
                  </View>
                )}
              </View>

              {/* Email Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Ionicons name="mail-outline" size={20} color="#2E8B57" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Vault Email Address"
                  placeholderTextColor="#999"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
                {email.length > 0 && validateEmail(email) && (
                  <View style={styles.validIcon}>
                    <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  </View>
                )}
              </View>

              {/* Password Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color="#2E8B57" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Vault Password"
                  placeholderTextColor="#999"
                  value={pass}
                  onChangeText={setPass}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  disabled={isLoading}
                >
                  <Ionicons
                    name={showPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color="#2E8B57"
                  />
                </TouchableOpacity>
              </View>

              {/* Biometric Option */}
             <TouchableOpacity 
  style={styles.biometricButton}
  onPress={handleBiometricAuth}
>
  <Ionicons name="finger-print" size={20} color="#2E8B57" />
  <Text style={styles.biometricText}>Use Biometric Authentication</Text>
  <Ionicons name="chevron-forward" size={16} color="#2E8B57" />
</TouchableOpacity>


              {/* Login Button */}
              <TouchableOpacity
                style={[
                  styles.loginButton, 
                  (isLoading || loginAttempts >= 3) && styles.loginButtonDisabled
                ]}
                onPress={loginVault}
                disabled={isLoading || loginAttempts >= 3}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={
                    isLoading || loginAttempts >= 3 
                      ? ['#ccc', '#999'] 
                      : ['#2E8B57', '#20B2AA']
                  }
                  style={styles.loginButtonGradient}
                >
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <Text style={styles.loginButtonText}>Authenticating...</Text>
                    </View>
                  ) : loginAttempts >= 3 ? (
                    <View style={styles.buttonContent}>
                      <Ionicons name="lock-closed" size={20} color="#fff" style={styles.buttonIcon} />
                      <Text style={styles.loginButtonText}>Account Locked</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <Ionicons name="shield-checkmark" size={20} color="#fff" style={styles.buttonIcon} />
                      <Text style={styles.loginButtonText}>Access Vault</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>Need Help?</Text>
                <View style={styles.divider} />
              </View>

              {/* Help Options */}
              <View style={styles.helpOptions}>
                <TouchableOpacity 
                  style={styles.helpButton}
                  onPress={() => {
                    Alert.alert(
                      "Forgot Vault Password", 
                      "Vault passwords cannot be recovered for security reasons. You may need to create a new vault.",
                      [
                        { text: "Cancel", style: "cancel" },
                        { text: "Create New Vault", onPress: () => navigation.navigate("CreateVaultId") }
                      ]
                    );
                  }}
                >
                  <Ionicons name="help-circle-outline" size={18} color="#2E8B57" />
                  <Text style={styles.helpButtonText}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.helpButton}
                  onPress={() => {
                    Alert.alert("Contact Support", "Our security team will help you with vault access issues.");
                  }}
                >
                  <Ionicons name="headset-outline" size={18} color="#2E8B57" />
                  <Text style={styles.helpButtonText}>Contact Support</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Security Information */}
            <View style={styles.securityInfo}>
              <View style={styles.securityCard}>
                <Ionicons name="information-circle" size={20} color="#2E8B57" />
                <View style={styles.securityTextContainer}>
                  <Text style={styles.securityTitle}>Security Notice</Text>
                  <Text style={styles.securityText}>
                    Your vault uses end-to-end encryption. We cannot recover your vault password if forgotten. 
                    Keep your credentials secure and consider using biometric authentication.
                  </Text>
                </View>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have a vault? </Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate("CreateVaultId")}
                disabled={isLoading}
              >
                <Text style={styles.createText}>Create Vault ID</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 30,
    paddingVertical: 20,
  },
  headerContainer: {
    alignItems: 'center',
    paddingTop: 20,
    marginBottom: 30,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    top: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    marginTop: 20,
    marginBottom: 20,
  },
  vaultIcon: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyIcon: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 20,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E8B57',
    marginLeft: 10,
  },
  formDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  securityStatus: {
    marginBottom: 20,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 8,
    fontWeight: '500',
  },
  attemptsWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 8,
    padding: 10,
  },
  attemptsText: {
    fontSize: 12,
    color: '#FF6B6B',
    marginLeft: 8,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e1e5e9',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 20,
    backgroundColor: '#f8f9fa',
    height: 55,
  },
  inputIconContainer: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 0,
  },
  eyeIcon: {
    padding: 5,
  },
  validIcon: {
    marginLeft: 8,
  },
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#e1e5e9',
    borderRadius: 15,
    paddingVertical: 15,
    marginBottom: 25,
    backgroundColor: 'rgba(46, 139, 87, 0.05)',
  },
  biometricText: {
    flex: 1,
    fontSize: 14,
    color: '#2E8B57',
    fontWeight: '500',
    marginLeft: 10,
  },
  loginButton: {
    borderRadius: 15,
    marginBottom: 25,
    overflow: 'hidden',
    shadowColor: '#2E8B57',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonIcon: {
    marginRight: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e1e5e9',
  },
  dividerText: {
    marginHorizontal: 15,
    color: '#999',
    fontSize: 14,
    fontWeight: '500',
  },
  helpOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  helpButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 10,
    paddingVertical: 12,
    marginHorizontal: 5,
  },
  helpButtonText: {
    fontSize: 12,
    color: '#2E8B57',
    fontWeight: '500',
    marginLeft: 5,
  },
  securityInfo: {
    marginBottom: 20,
  },
  securityCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    padding: 20,
    alignItems: 'flex-start',
  },
  securityTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2E8B57',
    marginBottom: 4,
  },
  securityText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
  },
  createText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});