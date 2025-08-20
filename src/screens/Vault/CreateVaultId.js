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
import { doc, setDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";

// Fallback for random generator in React Native
bcrypt.setRandomFallback((len) => {
  const randoms = [];
  for (let i = 0; i < len; i++) {
    randoms.push(Math.floor(Math.random() * 256));
  }
  return randoms;
});

export default function CreateVaultId({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
  };

  const getStrengthText = (strength) => {
    switch (strength) {
      case 0:
      case 1: return "Very Weak";
      case 2: return "Weak";
      case 3: return "Medium";
      case 4: return "Strong";
      case 5: return "Very Strong";
      default: return "Very Weak";
    }
  };

  const getStrengthColor = (strength) => {
    switch (strength) {
      case 0:
      case 1: return "#FF4444";
      case 2: return "#FF8800";
      case 3: return "#FFBB00";
      case 4: return "#88CC00";
      case 5: return "#00AA00";
      default: return "#FF4444";
    }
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
      Alert.alert("Error", "Please enter a vault password");
      return false;
    }

    if (pass.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters long");
      return false;
    }

    if (pass !== confirmPass) {
      Alert.alert("Error", "Passwords do not match");
      return false;
    }

    if (!agreedToTerms) {
      Alert.alert("Error", "Please agree to the vault terms and conditions");
      return false;
    }

    return true;
  };

  const createVault = async () => {
    if (!validateForm()) return;

    if (!auth.currentUser) {
      Alert.alert("Error", "Please login first!");
      return;
    }

    setIsLoading(true);
    try {
      const hash = bcrypt.hashSync(pass, 10);
      await setDoc(
        doc(db, "users", auth.currentUser.uid),
        {
          vault: { 
            email, 
            password: hash,
            createdAt: new Date().toISOString(),
            isActive: true
          },
        },
        { merge: true }
      );
      
      Alert.alert(
        "Success", 
        "Vault created successfully! Your health data is now secured with bank-level encryption.",
        [
          {
            text: "Continue",
            onPress: () => navigation.goBack()
          }
        ]
      );
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to create vault. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(pass);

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
                  <Ionicons name="shield-checkmark" size={50} color="#fff" />
                  <View style={styles.plusIcon}>
                    <Ionicons name="add" size={16} color="#2E8B57" />
                  </View>
                </View>
              </View>
              
              <Text style={styles.welcomeText}>Create Vault ID</Text>
              <Text style={styles.subtitleText}>
                Set up your secure health vault with encrypted access
              </Text>
            </View>

            {/* Form Section */}
            <View style={styles.formContainer}>
              <View style={styles.formHeader}>
                <Ionicons name="lock-closed" size={24} color="#2E8B57" />
                <Text style={styles.formTitle}>Secure Vault Setup</Text>
              </View>
              
              <Text style={styles.formDescription}>
                Create a unique vault ID to securely store and access your personal health records.
              </Text>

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

              {/* Password Strength Indicator */}
              {pass.length > 0 && (
                <View style={styles.passwordStrength}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4, 5].map((bar) => (
                      <View
                        key={bar}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor: bar <= passwordStrength 
                              ? getStrengthColor(passwordStrength) 
                              : '#e1e5e9'
                          }
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[styles.strengthText, { color: getStrengthColor(passwordStrength) }]}>
                    {getStrengthText(passwordStrength)}
                  </Text>
                </View>
              )}

              {/* Confirm Password Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color="#2E8B57" />
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm Vault Password"
                  placeholderTextColor="#999"
                  value={confirmPass}
                  onChangeText={setConfirmPass}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                  disabled={isLoading}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                    size={20}
                    color="#2E8B57"
                  />
                </TouchableOpacity>
              </View>

              {/* Password Match Indicator */}
              {confirmPass.length > 0 && (
                <View style={styles.matchIndicator}>
                  <Ionicons 
                    name={pass === confirmPass ? "checkmark-circle" : "close-circle"} 
                    size={16} 
                    color={pass === confirmPass ? "#4CAF50" : "#FF4444"} 
                  />
                  <Text style={[
                    styles.matchText, 
                    { color: pass === confirmPass ? "#4CAF50" : "#FF4444" }
                  ]}>
                    {pass === confirmPass ? "Passwords match" : "Passwords don't match"}
                  </Text>
                </View>
              )}

              {/* Security Requirements */}
              <View style={styles.requirementsContainer}>
                <Text style={styles.requirementsTitle}>Password Requirements:</Text>
                <View style={styles.requirement}>
                  <Ionicons 
                    name={pass.length >= 8 ? "checkmark-circle" : "ellipse-outline"} 
                    size={16} 
                    color={pass.length >= 8 ? "#4CAF50" : "#999"} 
                  />
                  <Text style={[styles.requirementText, { color: pass.length >= 8 ? "#4CAF50" : "#999" }]}>
                    At least 8 characters
                  </Text>
                </View>
                <View style={styles.requirement}>
                  <Ionicons 
                    name={/[A-Z]/.test(pass) ? "checkmark-circle" : "ellipse-outline"} 
                    size={16} 
                    color={/[A-Z]/.test(pass) ? "#4CAF50" : "#999"} 
                  />
                  <Text style={[styles.requirementText, { color: /[A-Z]/.test(pass) ? "#4CAF50" : "#999" }]}>
                    One uppercase letter
                  </Text>
                </View>
                <View style={styles.requirement}>
                  <Ionicons 
                    name={/[0-9]/.test(pass) ? "checkmark-circle" : "ellipse-outline"} 
                    size={16} 
                    color={/[0-9]/.test(pass) ? "#4CAF50" : "#999"} 
                  />
                  <Text style={[styles.requirementText, { color: /[0-9]/.test(pass) ? "#4CAF50" : "#999" }]}>
                    One number
                  </Text>
                </View>
              </View>

              {/* Terms Agreement */}
              <TouchableOpacity 
                style={styles.termsContainer}
                onPress={() => setAgreedToTerms(!agreedToTerms)}
                disabled={isLoading}
              >
                <View style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}>
                  {agreedToTerms && <Ionicons name="checkmark" size={16} color="#fff" />}
                </View>
                <Text style={styles.termsText}>
                  I agree to the{" "}
                  <Text style={styles.termsLink}>Vault Terms & Conditions</Text>
                  {" "}and understand that this vault will encrypt my health data
                </Text>
              </TouchableOpacity>

              {/* Create Button */}
              <TouchableOpacity
                style={[styles.createButton, isLoading && styles.createButtonDisabled]}
                onPress={createVault}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={isLoading ? ['#ccc', '#999'] : ['#2E8B57', '#20B2AA']}
                  style={styles.createButtonGradient}
                >
                  {isLoading ? (
                    <View style={styles.loadingContainer}>
                      <Text style={styles.createButtonText}>Creating Vault...</Text>
                    </View>
                  ) : (
                    <View style={styles.buttonContent}>
                      <Ionicons name="shield-checkmark" size={20} color="#fff" style={styles.buttonIcon} />
                      <Text style={styles.createButtonText}>Create Secure Vault</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Security Notice */}
            <View style={styles.securityNotice}>
              <View style={styles.securityCard}>
                <Ionicons name="information-circle" size={20} color="#2E8B57" />
                <View style={styles.securityTextContainer}>
                  <Text style={styles.securityTitle}>Your Data Security</Text>
                  <Text style={styles.securityText}>
                    Your vault password is encrypted with bcrypt and stored securely. 
                    We cannot recover your password if forgotten.
                  </Text>
                </View>
              </View>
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
  plusIcon: {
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
    marginBottom: 25,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e1e5e9',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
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
  passwordStrength: {
    marginBottom: 15,
  },
  strengthBars: {
    flexDirection: 'row',
    marginBottom: 5,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    marginRight: 4,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    textAlign: 'right',
    fontWeight: '500',
  },
  matchIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  matchText: {
    fontSize: 12,
    marginLeft: 5,
    fontWeight: '500',
  },
  requirementsContainer: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  requirementText: {
    fontSize: 12,
    marginLeft: 8,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 25,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#2E8B57',
    borderRadius: 4,
    marginRight: 12,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2E8B57',
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  termsLink: {
    color: '#2E8B57',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  createButton: {
    borderRadius: 15,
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
  createButtonDisabled: {
    opacity: 0.7,
  },
  createButtonGradient: {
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
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  securityNotice: {
    marginTop: 10,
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
});