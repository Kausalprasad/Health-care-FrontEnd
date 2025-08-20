"use client"

import { useState } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { BASE_URL } from "../../config/config"

export default function PrescriptionReader({ navigation }) {
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const pickImage = async (fromCamera) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync()

    if (!permission.granted) {
      Alert.alert("Permission Required", `${fromCamera ? "Camera" : "Gallery"} access is needed to continue.`)
      return
    }

    const pickerResult = fromCamera
      ? await ImagePicker.launchCameraAsync({
          base64: true,
          quality: 0.8,
          allowsEditing: true,
          aspect: [4, 3],
        })
      : await ImagePicker.launchImageLibraryAsync({
          base64: true,
          quality: 0.8,
          allowsEditing: true,
          aspect: [4, 3],
        })

    if (!pickerResult.canceled) {
      const img = pickerResult.assets[0]
      setImage(img.uri)
      sendToBackend(img)
    }
  }

  const sendToBackend = async (img) => {
    try {
      setLoading(true)
      setResult(null)

      const formData = new FormData()
      formData.append("file", {
        uri: img.uri,
        name: "prescription.jpg",
        type: "image/jpeg",
      })

      const res = await fetch(`${BASE_URL}/api/prescription/read`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`)
      }

      const data = await res.json()
      console.log("✅ Prescription data received:", JSON.stringify(data, null, 2))
      setResult(data)
    } catch (err) {
      console.error("Prescription analysis error:", err)
      Alert.alert("Analysis Failed", "Unable to process the prescription. Please try again with a clearer image.")
    } finally {
      setLoading(false)
    }
  }

  // Helper function to safely convert any data to string
  const safeStringify = (data, fallback = "Not available") => {
    if (!data || data === null || data === undefined) {
      return fallback
    }

    // If it's already a string, return it
    if (typeof data === "string") {
      return data.trim() || fallback
    }

    // If it's a number or boolean, convert to string
    if (typeof data === "number" || typeof data === "boolean") {
      return String(data)
    }

    // If it's an array, process each item
    if (Array.isArray(data)) {
      if (data.length === 0) return fallback

      return data
        .map((item) => {
          if (typeof item === "string") return item
          if (typeof item === "number" || typeof item === "boolean") return String(item)
          if (typeof item === "object" && item !== null) {
            // Handle medication objects
            const parts = []
            if (item.name) parts.push(String(item.name))
            if (item.dosage) parts.push(String(item.dosage))
            if (item.duration) parts.push(`for ${String(item.duration)}`)
            if (item.frequency) parts.push(String(item.frequency))
            if (item.instructions) parts.push(`(${String(item.instructions)})`)
            return parts.length > 0 ? parts.join(" - ") : "Unknown medication"
          }
          return String(item)
        })
        .join("\n")
    }

    // If it's an object, convert to readable string
    if (typeof data === "object" && data !== null) {
      try {
        const entries = Object.entries(data)
          .filter(([key, value]) => value !== null && value !== undefined && value !== "")
          .map(([key, value]) => `${String(key)}: ${String(value)}`)

        return entries.length > 0 ? entries.join("\n") : fallback
      } catch (error) {
        console.warn("Error processing object:", error)
        return fallback
      }
    }

    // For any other type, convert to string
    try {
      return String(data) || fallback
    } catch (error) {
      console.warn("Error converting to string:", error)
      return fallback
    }
  }

  // Helper function to render medication list safely
  const renderMedicationList = (medications) => {
    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return <Text style={styles.cardContent}>No medications detected</Text>
    }

    return medications.map((med, index) => {
      // Safely extract medication data
      const medicationName = med.name || `Medication ${index + 1}`
      const medicationDetails = []

      // Add all available details
      if (med.dosage) medicationDetails.push(`Dosage: ${String(med.dosage)}`)
      if (med.frequency) medicationDetails.push(`Frequency: ${String(med.frequency)}`)
      if (med.duration) medicationDetails.push(`Duration: ${String(med.duration)}`)
      if (med.instructions) medicationDetails.push(`Instructions: ${String(med.instructions)}`)

      // Handle any other properties dynamically
      Object.entries(med).forEach(([key, value]) => {
        if (!["name", "dosage", "frequency", "duration", "instructions"].includes(key) && value) {
          medicationDetails.push(`${key.charAt(0).toUpperCase() + key.slice(1)}: ${String(value)}`)
        }
      })

      return (
        <View key={index} style={styles.medicationItem}>
          <View style={styles.medicationHeader}>
            <Ionicons name="medical" size={16} color="#E91E63" />
            <Text style={styles.medicationName}>{medicationName}</Text>
          </View>
          {medicationDetails.length > 0 && (
            <View style={styles.medicationDetails}>
              {medicationDetails.map((detail, detailIndex) => (
                <Text key={detailIndex} style={styles.medicationDetail}>
                  {detail}
                </Text>
              ))}
            </View>
          )}
        </View>
      )
    })
  }

  const formatPrescriptionData = (data) => {
    if (!data) return null

    // Handle array response - take the first element
    const prescriptionData = Array.isArray(data) ? data[0] : data

    if (!prescriptionData) return null

    console.log("📋 Formatting prescription data:", JSON.stringify(prescriptionData, null, 2))

    // Helper function to safely extract patient details from various structures
    const extractPatientDetails = (data) => {
      const patientDetails = data.patient_details || {}

      return {
        name: patientDetails.patient_name || patientDetails.name || data.patient_name || data.patient,
        age: patientDetails.age || data.age,
        sex: patientDetails.sex || patientDetails.gender || data.sex || data.gender,
        uhid: patientDetails.uhid_no || patientDetails.uhid || data.uhid_no,
        regNo: patientDetails.reg_no || patientDetails.registration_no || data.reg_no,
        mobile: patientDetails.mobile_no || patientDetails.phone || data.mobile_no,
        regDate: patientDetails.reg_date || patientDetails.registration_date || data.reg_date || data.date,
        weight: patientDetails.weight || data.weight,
        bp: patientDetails.blood_pressure || patientDetails.bp || data.blood_pressure || data.bp,
        pulse: patientDetails.pulse_rate || patientDetails.pulse || patientDetails.pr || data.pulse_rate,
      }
    }

    // Helper function to extract patient condition from various structures
    const extractPatientCondition = (data) => {
      const condition = data.patient_condition

      if (!condition) return null

      if (typeof condition === "string") {
        return condition
      }

      if (typeof condition === "object") {
        const parts = []
        if (condition.chief_complaints) parts.push(`Chief Complaints: ${condition.chief_complaints}`)
        if (condition.bp) parts.push(`BP: ${condition.bp}`)
        if (condition.pr) parts.push(`Pulse: ${condition.pr}`)
        if (condition.wt) parts.push(`Weight: ${condition.wt}`)
        if (condition.past_medical_history && condition.past_medical_history !== "0/E") {
          parts.push(`Past Medical History: ${condition.past_medical_history}`)
        }
        return parts.length > 0 ? parts.join("\n") : null
      }

      return String(condition)
    }

    // Helper function to extract medications with various field names
    const extractMedications = (data) => {
      const medications = data.medications || data.medicines || []

      if (!Array.isArray(medications)) return []

      return medications.map((med) => {
        if (typeof med === "string") return { name: med }

        return {
          name: med.medication_name || med.name || med.medicine_name || "Unknown Medication",
          dosage: med.dosage || med.dose || med.strength,
          duration: med.duration || med.period,
          frequency: med.frequency || med.timing,
          instructions: med.instructions || med.notes || med.directions,
          // Handle any other fields
          ...Object.fromEntries(
            Object.entries(med).filter(
              ([key]) =>
                ![
                  "medication_name",
                  "name",
                  "medicine_name",
                  "dosage",
                  "dose",
                  "strength",
                  "duration",
                  "period",
                  "frequency",
                  "timing",
                  "instructions",
                  "notes",
                  "directions",
                ].includes(key),
            ),
          ),
        }
      })
    }

    const patientDetails = extractPatientDetails(prescriptionData)

    return {
      // Patient details
      patient: patientDetails.name,
      age: patientDetails.age,
      sex: patientDetails.sex,
      uhid: patientDetails.uhid,
      regNo: patientDetails.regNo,
      mobile: patientDetails.mobile,
      date: patientDetails.regDate,
      weight: patientDetails.weight,
      bloodPressure: patientDetails.bp,
      pulse: patientDetails.pulse,

      // Medical information
      patient_condition: extractPatientCondition(prescriptionData),
      medications: extractMedications(prescriptionData),
      diagnoses: prescriptionData.diagnoses || prescriptionData.diagnosis || [],
      follow_ups: prescriptionData.follow_ups || prescriptionData.followups || prescriptionData.follow_up || [],
      other_notes: prescriptionData.other_notes || prescriptionData.notes || prescriptionData.additional_notes || [],

      // Fallback fields
      doctor: prescriptionData.doctor || prescriptionData.physician || prescriptionData.prescriber,
      dosage: prescriptionData.dosage,
      instructions: prescriptionData.instructions || prescriptionData.directions,
      pharmacy: prescriptionData.pharmacy,
    }
  }

  const formattedResult = formatPrescriptionData(result)

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />

      {/* Header */}
      <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText}>Prescription Reader</Text>
          <Text style={styles.headerSubtitle}>AI-Powered Medicine Analysis</Text>
        </View>

        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="help-circle-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Instructions Card */}
        <View style={styles.instructionsCard}>
          <View style={styles.instructionsHeader}>
            <Ionicons name="information-circle" size={24} color="#2E8B57" />
            <Text style={styles.instructionsTitle}>How to Use</Text>
          </View>
          <Text style={styles.instructionsText}>
            Take a clear photo of your prescription or select one from your gallery. Our AI will extract medication
            details, dosages, and instructions.
          </Text>
        </View>

        {/* Upload Buttons */}
        <View style={styles.uploadSection}>
          <Text style={styles.sectionTitle}>Upload Prescription</Text>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.uploadButton} onPress={() => pickImage(true)} disabled={loading}>
              <LinearGradient colors={["#4CAF50", "#45A049"]} style={styles.buttonGradient}>
                <Ionicons name="camera" size={24} color="#fff" />
                <Text style={styles.buttonText}>Take Photo</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.uploadButton} onPress={() => pickImage(false)} disabled={loading}>
              <LinearGradient colors={["#2196F3", "#1976D2"]} style={styles.buttonGradient}>
                <Ionicons name="images" size={24} color="#fff" />
                <Text style={styles.buttonText}>From Gallery</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Image Preview */}
        {image && (
          <View style={styles.imageSection}>
            <Text style={styles.sectionTitle}>Uploaded Image</Text>
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.prescriptionImage} />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => {
                  setImage(null)
                  setResult(null)
                }}
              >
                <Ionicons name="close-circle" size={24} color="#FF5722" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2E8B57" />
            <Text style={styles.loadingText}>Analyzing prescription...</Text>
            <Text style={styles.loadingSubtext}>This may take a few seconds</Text>
          </View>
        )}

        {/* Results */}
        {formattedResult && !loading && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Ionicons name="document-text" size={24} color="#2E8B57" />
              <Text style={styles.sectionTitle}>Analysis Results</Text>
            </View>

            {/* Patient Info - Enhanced */}
            {(formattedResult.patient || formattedResult.age || formattedResult.sex) && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="person" size={20} color="#4CAF50" />
                  <Text style={styles.cardTitle}>Patient Information</Text>
                </View>
                <Text style={styles.cardContent}>
                  {formattedResult.patient && `Name: ${formattedResult.patient}`}
                  {formattedResult.age && formattedResult.age !== "Not available" && (
                    <Text>
                      {formattedResult.patient ? "\n" : ""}Age: {formattedResult.age} years
                    </Text>
                  )}
                  {formattedResult.sex && formattedResult.sex !== "Not available" && (
                    <Text>
                      {formattedResult.patient || formattedResult.age ? "\n" : ""}Gender: {formattedResult.sex}
                    </Text>
                  )}
                  {formattedResult.uhid && formattedResult.uhid !== "Not available" && (
                    <Text>
                      {"\n"}UHID: {formattedResult.uhid}
                    </Text>
                  )}
                  {formattedResult.regNo && formattedResult.regNo !== "Not available" && (
                    <Text>
                      {"\n"}Registration No: {formattedResult.regNo}
                    </Text>
                  )}
                  {formattedResult.mobile && formattedResult.mobile !== "Not available" && (
                    <Text>
                      {"\n"}Mobile: {formattedResult.mobile}
                    </Text>
                  )}
                </Text>
              </View>
            )}

            {/* Vital Signs */}
            {(formattedResult.weight || formattedResult.bloodPressure || formattedResult.pulse) && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="heart" size={20} color="#E91E63" />
                  <Text style={styles.cardTitle}>Vital Signs</Text>
                </View>
                <Text style={styles.cardContent}>
                  {formattedResult.weight &&
                    formattedResult.weight !== "Not available" &&
                    `Weight: ${formattedResult.weight}`}
                  {formattedResult.bloodPressure && formattedResult.bloodPressure !== "Not available" && (
                    <Text>
                      {formattedResult.weight ? "\n" : ""}Blood Pressure: {formattedResult.bloodPressure}
                    </Text>
                  )}
                  {formattedResult.pulse && formattedResult.pulse !== "Not available" && (
                    <Text>
                      {formattedResult.weight || formattedResult.bloodPressure ? "\n" : ""}Pulse Rate:{" "}
                      {formattedResult.pulse}
                    </Text>
                  )}
                </Text>
              </View>
            )}

            {/* Date */}
            {formattedResult.date && formattedResult.date !== "Not available" && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="calendar" size={20} color="#FF9800" />
                  <Text style={styles.cardTitle}>Registration Date</Text>
                </View>
                <Text style={styles.cardContent}>{formattedResult.date}</Text>
              </View>
            )}

            {/* Patient Condition */}
            {formattedResult.patient_condition && formattedResult.patient_condition !== "Not available" && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="fitness" size={20} color="#9C27B0" />
                  <Text style={styles.cardTitle}>Patient Condition</Text>
                </View>
                <Text style={styles.cardContent}>{formattedResult.patient_condition}</Text>
              </View>
            )}

            {/* Medications */}
            {formattedResult.medications &&
              Array.isArray(formattedResult.medications) &&
              formattedResult.medications.length > 0 && (
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="medical-outline" size={20} color="#E91E63" />
                    <Text style={styles.cardTitle}>Medications</Text>
                  </View>
                  <View style={styles.medicationsContainer}>{renderMedicationList(formattedResult.medications)}</View>
                </View>
              )}

            {/* Diagnoses */}
            {formattedResult.diagnoses &&
              Array.isArray(formattedResult.diagnoses) &&
              formattedResult.diagnoses.length > 0 && (
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="medical" size={20} color="#2196F3" />
                    <Text style={styles.cardTitle}>Diagnoses</Text>
                  </View>
                  <Text style={styles.cardContent}>
                    {formattedResult.diagnoses.map((diagnosis, index) => (
                      <Text key={index}>
                        {index > 0 ? "\n" : ""}• {String(diagnosis)}
                      </Text>
                    ))}
                  </Text>
                </View>
              )}

            {/* Follow-ups */}
            {formattedResult.follow_ups &&
              Array.isArray(formattedResult.follow_ups) &&
              formattedResult.follow_ups.length > 0 && (
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="calendar-outline" size={20} color="#607D8B" />
                    <Text style={styles.cardTitle}>Follow-up Instructions</Text>
                  </View>
                  <Text style={styles.cardContent}>
                    {formattedResult.follow_ups.map((followUp, index) => (
                      <Text key={index}>
                        {index > 0 ? "\n" : ""}• {String(followUp)}
                      </Text>
                    ))}
                  </Text>
                </View>
              )}

            {/* Other Notes */}
            {formattedResult.other_notes &&
              Array.isArray(formattedResult.other_notes) &&
              formattedResult.other_notes.length > 0 && (
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="document-text" size={20} color="#795548" />
                    <Text style={styles.cardTitle}>Additional Notes</Text>
                  </View>
                  <Text style={styles.cardContent}>
                    {formattedResult.other_notes.map((note, index) => (
                      <Text key={index}>
                        {index > 0 ? "\n" : ""}• {String(note)}
                      </Text>
                    ))}
                  </Text>
                </View>
              )}

            {/* Doctor Info */}
            {formattedResult.doctor && formattedResult.doctor !== "Not available" && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="medical" size={20} color="#2196F3" />
                  <Text style={styles.cardTitle}>Prescribed By</Text>
                </View>
                <Text style={styles.cardContent}>{formattedResult.doctor}</Text>
              </View>
            )}

            {/* General Instructions */}
            {formattedResult.instructions && formattedResult.instructions !== "Not available" && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="list" size={20} color="#FF5722" />
                  <Text style={styles.cardTitle}>General Instructions</Text>
                </View>
                <Text style={styles.cardContent}>{formattedResult.instructions}</Text>
              </View>
            )}

            {/* Disclaimer */}
            <View style={styles.disclaimerCard}>
              <View style={styles.disclaimerHeader}>
                <Ionicons name="warning" size={20} color="#FF9800" />
                <Text style={styles.disclaimerTitle}>Important Notice</Text>
              </View>
              <Text style={styles.disclaimerText}>
                This analysis is for informational purposes only. Always consult with your healthcare provider or
                pharmacist for accurate medication information and proper usage instructions.
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-outline" size={20} color="#2E8B57" />
                <Text style={styles.actionButtonText}>Share Results</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="save-outline" size={20} color="#2E8B57" />
                <Text style={styles.actionButtonText}>Save to Vault</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Empty State */}
        {!image && !loading && (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
            <Text style={styles.emptyStateTitle}>No Prescription Selected</Text>
            <Text style={styles.emptyStateText}>Upload a prescription image to get started with AI analysis</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    alignItems: "center",
  },
  headerTitleText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 2,
  },
  helpButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  instructionsCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
    marginBottom: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  instructionsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 10,
  },
  instructionsText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  uploadSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  uploadButton: {
    flex: 1,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  imageSection: {
    marginBottom: 25,
  },
  imageContainer: {
    position: "relative",
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  prescriptionImage: {
    width: "100%",
    height: 250,
    borderRadius: 15,
  },
  removeImageButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 12,
    padding: 4,
  },
  loadingContainer: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginTop: 15,
  },
  loadingSubtext: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
  },
  resultsSection: {
    marginBottom: 30,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  resultCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 8,
  },
  cardContent: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
    marginLeft: 28,
  },
  medicationsContainer: {
    marginLeft: 28,
  },
  medicationItem: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#E91E63",
  },
  medicationHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 6,
  },
  medicationDetails: {
    marginLeft: 22,
  },
  medicationDetail: {
    fontSize: 14,
    color: "#555",
    marginBottom: 4,
    lineHeight: 18,
  },
  detailLabel: {
    fontWeight: "600",
    color: "#333",
  },
  disclaimerCard: {
    backgroundColor: "#FFF3E0",
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#FF9800",
  },
  disclaimerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  disclaimerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#E65100",
    marginLeft: 8,
  },
  disclaimerText: {
    fontSize: 13,
    color: "#BF360C",
    lineHeight: 18,
    marginLeft: 28,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: "#2E8B57",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonText: {
    color: "#2E8B57",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    backgroundColor: "#fff",
    borderRadius: 15,
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#666",
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
})
