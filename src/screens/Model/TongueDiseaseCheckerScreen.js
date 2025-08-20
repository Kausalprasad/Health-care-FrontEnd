import React, { useState, useEffect } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { Camera } from "expo-camera"
import { BASE_URL } from "../../config/config"

export default function TongueDiseaseCheckerScreen({ navigation }) {
  const [hasCameraPermission, setHasCameraPermission] = useState(null)
  const [hasGalleryPermission, setHasGalleryPermission] = useState(null)
  const [imageUri, setImageUri] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    ;(async () => {
      // Request camera permission
      const cameraStatus = await Camera.requestCameraPermissionsAsync()
      setHasCameraPermission(cameraStatus.granted === true)

      // Request gallery permission
      const galleryStatus = await ImagePicker.requestMediaLibraryPermissionsAsync()
      setHasGalleryPermission(galleryStatus.granted === true)

      if (!galleryStatus.granted) {
        Alert.alert("Permission required", "We need access to your gallery to pick images.")
      }
    })()
  }, [])

  // Pick image from gallery
  const pickImage = async () => {
    if (!hasGalleryPermission) {
      Alert.alert("Permission denied", "No access to gallery")
      return
    }
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri)
        setResult(null)
        setError(null)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image: " + error.message)
    }
  }

  // Take photo with camera
  const takePhoto = async () => {
    if (!hasCameraPermission) {
      Alert.alert("Camera permission not granted")
      return
    }
    try {
      let result = await ImagePicker.launchCameraAsync({
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImageUri(result.assets[0].uri)
        setResult(null)
        setError(null)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo: " + error.message)
    }
  }

  // Upload image to backend
  const uploadImage = async () => {
    if (!imageUri) {
      Alert.alert("No image selected", "Please select or capture an image first.")
      return
    }

    setLoading(true)
    setResult(null)
    setError(null)

    try {
      const formData = new FormData()
      const filename = imageUri.split("/").pop()
      const match = /\.(\w+)$/.exec(filename)
      const type = match ? `image/${match[1]}` : "image/jpeg"

      formData.append("file", {
        uri: imageUri,
        name: filename,
        type,
      })

      console.log("Uploading to:", `${BASE_URL}/api/tongue-disease`)
      console.log("FormData:", { filename, type, uri: imageUri })

      const response = await fetch(`${BASE_URL}/api/tongue-disease`, {
        method: "POST",
        body: formData,
      })

      console.log("Response status:", response.status)
      console.log("Response headers:", response.headers)

      if (!response.ok) {
        const text = await response.text()
        console.log("Error response:", text)
        throw new Error(`Server error: ${response.status} - ${text}`)
      }

      const data = await response.json()
      console.log("Success response:", JSON.stringify(data, null, 2))
      setResult(data)
    } catch (err) {
      console.error("Upload failed:", err)
      setError(err.message || "Failed to analyze image. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Helper function to render any value
  const renderValue = (value, key) => {
    if (value === null || value === undefined) return null
    
    if (Array.isArray(value)) {
      return (
        <View key={key} style={{ marginTop: 8 }}>
          <Text style={styles.sectionHeaderText}>{key}:</Text>
          {value.map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <Ionicons name="ellipse" size={6} color="#2E8B57" style={{ marginTop: 8, marginRight: 8 }} />
              <Text style={styles.bodyText}>{String(item)}</Text>
            </View>
          ))}
        </View>
      )
    }
    
    if (typeof value === 'object') {
      return (
        <View key={key} style={{ marginTop: 8 }}>
          <Text style={styles.sectionHeaderText}>{key}:</Text>
          {Object.entries(value).map(([subKey, subValue]) => (
            <View key={subKey} style={{ marginLeft: 12, marginTop: 4 }}>
              <Text style={styles.bodyText}>
                <Text style={{ fontWeight: '600' }}>{subKey}:</Text> {String(subValue)}
              </Text>
            </View>
          ))}
        </View>
      )
    }
    
    return (
      <View key={key} style={{ marginTop: 8 }}>
        <Text style={styles.sectionHeaderText}>{key}:</Text>
        <Text style={styles.bodyText}>{String(value)}</Text>
      </View>
    )
  }

  const SectionHeader = ({ icon, title }) => (
    <View style={styles.sectionHeader}>
      <Ionicons name={icon} size={18} color="#2E8B57" />
      <Text style={styles.sectionHeaderText}>{title}</Text>
    </View>
  )

  if (hasCameraPermission === null || hasGalleryPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2E8B57" />
          <Text style={styles.loadingText}>Requesting permissions...</Text>
        </View>
      </SafeAreaView>
    )
  }

  if (hasCameraPermission === false || hasGalleryPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="camera-off-outline" size={64} color="#9ca3af" />
          <Text style={styles.permissionText}>Camera or Gallery access denied</Text>
          <Text style={styles.permissionSubtext}>Please enable permissions in Settings</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />

      {/* Header (same as Symptom Checker) */}
      <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => (navigation && navigation.goBack ? navigation.goBack() : null)}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerTitle}>
            <Text style={styles.headerTitleText}>Tongue Disease Checker</Text>
            <Text style={styles.headerSubtitle}>AI-Powered Image Analysis</Text>
          </View>

          <View style={styles.settingsButtonPlaceholder} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Instructions Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="information-circle-outline" size={20} color="#2E8B57" />
            <Text style={styles.cardTitle}>How to use</Text>
          </View>
          <Text style={styles.instructionText}>
            Take a clear photo of your tongue or select one from your gallery. Our AI will analyze the image and provide
            health insights.
          </Text>
        </View>

        {/* Image Selection Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="camera-outline" size={20} color="#2E8B57" />
            <Text style={styles.cardTitle}>Select Image</Text>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.actionButton} onPress={takePhoto} activeOpacity={0.9}>
              <LinearGradient colors={["#20B2AA", "#2E8B57"]} style={styles.actionButtonGradient}>
                <Ionicons name="camera" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Camera</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={pickImage} activeOpacity={0.9}>
              <LinearGradient colors={["#4CAF50", "#45A049"]} style={styles.actionButtonGradient}>
                <Ionicons name="images" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Gallery</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Image Preview */}
          {imageUri && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
              <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImageUri(null)}>
                <Ionicons name="close-circle" size={24} color="#ef4444" />
              </TouchableOpacity>
            </View>
          )}

          {/* Analyze Button */}
          {imageUri && (
            <TouchableOpacity
              style={[styles.analyzeButton, loading && { opacity: 0.7 }]}
              onPress={uploadImage}
              activeOpacity={0.9}
              disabled={loading}
            >
              <LinearGradient colors={["#8B5CF6", "#7C3AED"]} style={styles.analyzeButtonGradient}>
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="analytics-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                )}
                <Text style={styles.analyzeButtonText}>{loading ? "Analyzing..." : "Analyze Tongue"}</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* Result Card - Now shows ANY JSON structure */}
        {result && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Ionicons name="medical-outline" size={24} color="#2E8B57" />
              <Text style={styles.resultTitle}>Analysis Result</Text>
            </View>

            {/* Render all fields from the result */}
            {Object.entries(result).map(([key, value]) => renderValue(value, key))}

            <Text style={styles.disclaimer}>
              {'*'}This analysis is for informational purposes only and should not replace professional medical advice.
              Please consult a healthcare provider for proper diagnosis.
            </Text>
          </View>
        )}

        {/* Error Card */}
        {error && (
          <View style={styles.errorCard}>
            <Ionicons name="warning-outline" size={22} color="#FF5722" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fa" },

  // Header (same as Symptom Checker)
  header: { paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20 },
  headerContent: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { flex: 1, alignItems: "center" },
  headerTitleText: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  headerSubtitle: { fontSize: 12, color: "rgba(255, 255, 255, 0.8)" },
  settingsButtonPlaceholder: { width: 40 },

  // Content
  content: { flex: 1, paddingHorizontal: 20, paddingVertical: 20 },

  // Cards
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeaderRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  cardTitle: { marginLeft: 8, fontSize: 16, fontWeight: "700", color: "#2E8B57" },

  instructionText: { fontSize: 14, color: "#4b5563", lineHeight: 20 },

  // Buttons
  buttonRow: { flexDirection: "row", gap: 12 },
  actionButton: {
    flex: 1,
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#2E8B57",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  actionButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 8,
  },
  actionButtonText: { color: "#fff", fontSize: 15, fontWeight: "700" },

  // Image
  imageContainer: { position: "relative", marginTop: 16 },
  imagePreview: {
    width: "100%",
    height: 240,
    borderRadius: 12,
    backgroundColor: "#f3f4f6",
  },
  removeImageBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 2,
  },

  // Analyze button
  analyzeButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 16,
    shadowColor: "#8B5CF6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  analyzeButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  analyzeButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  // Result
  resultCard: {
    backgroundColor: "#e8f5e9",
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#a5d6a7",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  resultHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  resultTitle: { fontSize: 18, fontWeight: "bold", color: "#2E8B57", marginLeft: 8 },

  sectionHeader: { flexDirection: "row", alignItems: "center", marginTop: 12, marginBottom: 6 },
  sectionHeaderText: { marginLeft: 6, fontWeight: "700", color: "#1f2937", fontSize: 15 },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 4 },
  bodyText: { color: "#1f2937", fontSize: 14.5, lineHeight: 22, flex: 1 },

  disclaimer: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#c8e6c9",
    paddingTop: 10,
  },

  // Error
  errorCard: {
    backgroundColor: "#ffebee",
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ef9a9a",
  },
  errorText: { fontSize: 14, color: "#d32f2f", marginLeft: 10, flexShrink: 1 },

  // Loading/Permission states
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  loadingText: { marginTop: 12, fontSize: 16, color: "#4b5563" },
  permissionText: { fontSize: 18, fontWeight: "600", color: "#374151", marginTop: 12, textAlign: "center" },
  permissionSubtext: { fontSize: 14, color: "#6b7280", marginTop: 4, textAlign: "center" },
})