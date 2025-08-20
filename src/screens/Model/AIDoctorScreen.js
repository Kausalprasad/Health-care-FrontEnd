"use client"

import { useState } from "react"
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { BASE_URL } from "../../config/config"

const AGE_GROUPS = [
  { label: "Child", value: "child" },
  { label: "Teen", value: "teen" },
  { label: "Adult", value: "adult" },
  { label: "Senior", value: "senior" },
]

const GENDERS = [
  { label: "Unspecified", value: "unspecified" },
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
]

const QUICK_SYMPTOMS = ["Fever", "Cough", "Headache", "Sore throat", "Fatigue", "Nausea"]

export default function AIDoctorScreen({ navigation }) {
  const [symptoms, setSymptoms] = useState("")
  const [ageGroup, setAgeGroup] = useState("adult")
  const [gender, setGender] = useState("unspecified")
  const [conditions, setConditions] = useState("")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const onAddQuickSymptom = (s) => {
    const exists = symptoms.toLowerCase().includes(s.toLowerCase())
    if (exists) return
    setSymptoms((prev) => (prev.trim().length ? prev.trim() + ", " + s : s))
  }

  const fetchAdvice = async () => {
    if (!symptoms.trim()) {
      setError("Please enter your symptoms to get advice.")
      setResult(null)
      return
    }
    setLoading(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch(`${BASE_URL}/api/ai-doctor/advice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms,
          age_group: ageGroup,
          gender,
          medical_conditions: conditions
            ? conditions
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean)
            : [],
        }),
      })

      if (!res.ok) {
        const txt = await res.text()
        throw new Error(txt || "Server error")
      }

      const data = await res.json()
      setResult(data)
    } catch (e) {
      console.error("AI Doctor fetch error:", e)
      setError("Error fetching advice. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />

      {/* Header */}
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
            <Text style={styles.headerTitleText}>AI Doctor</Text>
            <Text style={styles.headerSubtitle}>Personalized Health Advice</Text>
          </View>

          <View style={styles.settingsButtonPlaceholder} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Symptoms Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="chatbubbles-outline" size={20} color="#2E8B57" />
            <Text style={styles.cardTitle}>Describe your symptoms</Text>
          </View>

          {/* Quick tags */}
          <View style={styles.tagRow}>
            {QUICK_SYMPTOMS.map((tag) => (
              <TouchableOpacity key={tag} onPress={() => onAddQuickSymptom(tag)} style={styles.tag}>
                <Ionicons name="add" size={14} color="#2E8B57" />
                <Text style={styles.tagText}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TextInput
            style={styles.textArea}
            placeholder="E.g., fever, cough, body ache, fatigue..."
            placeholderTextColor="#9aa2ad"
            value={symptoms}
            onChangeText={setSymptoms}
            multiline
          />
        </View>

        {/* Demographics Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="people-outline" size={20} color="#2E8B57" />
            <Text style={styles.cardTitle}>About you</Text>
          </View>

          <Text style={styles.label}>Age group</Text>
          <View style={styles.chipsRow}>
            {AGE_GROUPS.map((opt) => {
              const active = ageGroup === opt.value
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setAgeGroup(opt.value)}
                  style={[styles.chip, active && styles.chipActive]}
                  activeOpacity={0.9}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>

          <Text style={[styles.label, { marginTop: 14 }]}>Gender</Text>
          <View style={styles.chipsRow}>
            {GENDERS.map((opt) => {
              const active = gender === opt.value
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => setGender(opt.value)}
                  style={[styles.chip, active && styles.chipActive]}
                  activeOpacity={0.9}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

        {/* Conditions Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="bandage-outline" size={20} color="#2E8B57" />
            <Text style={styles.cardTitle}>Medical conditions</Text>
          </View>
          <Text style={styles.helpText}>Optional. Comma separated. Example: Diabetes, Hypertension</Text>
          <TextInput
            style={styles.input}
            placeholder="Medical conditions (comma separated)"
            placeholderTextColor="#9aa2ad"
            value={conditions}
            onChangeText={setConditions}
          />
        </View>

        {/* Get Advice Button */}
        <TouchableOpacity onPress={fetchAdvice} activeOpacity={0.9} disabled={loading} style={styles.ctaButtonWrapper}>
          <LinearGradient colors={["#4CAF50", "#45A049"]} style={styles.ctaButton}>
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="sparkles-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
            )}
            <Text style={styles.ctaText}>{loading ? "Getting Advice..." : "Get Advice"}</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Results Section */}
        {result && !loading && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <Ionicons name="medkit-outline" size={24} color="#2E8B57" />
              <Text style={styles.sectionTitle}>AI Health Analysis</Text>
            </View>

            {/* Condition Card */}
            {result.condition && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="pulse-outline" size={20} color="#E91E63" />
                  <Text style={styles.cardTitle}>Possible Condition</Text>
                </View>
                <Text style={styles.cardContent}>{result.condition}</Text>
              </View>
            )}

            {/* Description Card */}
            {result.description && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="document-text-outline" size={20} color="#2196F3" />
                  <Text style={styles.cardTitle}>Description</Text>
                </View>
                <Text style={styles.cardContent}>{result.description}</Text>
              </View>
            )}

            {/* Precautions Card */}
            {Array.isArray(result.precautions) && result.precautions.length > 0 && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="shield-checkmark-outline" size={20} color="#FF9800" />
                  <Text style={styles.cardTitle}>Precautions</Text>
                </View>
                <View style={styles.listContainer}>
                  {result.precautions.map((precaution, index) => (
                    <View key={index} style={styles.listItem}>
                      <View style={styles.bulletPoint} />
                      <Text style={styles.listText}>{precaution}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Home Remedies Card */}
            {Array.isArray(result.home_remedies) && result.home_remedies.length > 0 && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="home-outline" size={20} color="#4CAF50" />
                  <Text style={styles.cardTitle}>Home Remedies</Text>
                </View>
                <View style={styles.listContainer}>
                  {result.home_remedies.map((remedy, index) => (
                    <View key={index} style={styles.listItem}>
                      <View style={styles.bulletPoint} />
                      <Text style={styles.listText}>{remedy}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Medicines Card */}
            {Array.isArray(result.medicines) && result.medicines.length > 0 && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="medical-outline" size={20} color="#9C27B0" />
                  <Text style={styles.cardTitle}>Suggested Medicines</Text>
                </View>
                <View style={styles.listContainer}>
                  {result.medicines.map((medicine, index) => (
                    <View key={index} style={styles.medicineItem}>
                      <View style={styles.medicineHeader}>
                        <Ionicons name="medical" size={16} color="#9C27B0" />
                        <Text style={styles.medicineName}>{medicine}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Dosage Instructions Card */}
            {Array.isArray(result.dosage_instructions) && result.dosage_instructions.length > 0 && (
              <View style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="clipboard-outline" size={20} color="#FF5722" />
                  <Text style={styles.cardTitle}>Dosage Instructions</Text>
                </View>
                <View style={styles.listContainer}>
                  {result.dosage_instructions.map((instruction, index) => (
                    <View key={index} style={styles.dosageItem}>
                      <View style={styles.dosageNumber}>
                        <Text style={styles.dosageNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.dosageText}>{instruction}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Important Note Card */}
            {result.note && (
              <View style={styles.noteCard}>
                <View style={styles.cardHeader}>
                  <Ionicons name="information-circle-outline" size={20} color="#607D8B" />
                  <Text style={styles.cardTitle}>Important Note</Text>
                </View>
                <Text style={styles.noteText}>{result.note}</Text>
              </View>
            )}

            {/* Disclaimer Card */}
            <View style={styles.disclaimerCard}>
              <View style={styles.disclaimerHeader}>
                <Ionicons name="warning" size={20} color="#FF9800" />
                <Text style={styles.disclaimerTitle}>Medical Disclaimer</Text>
              </View>
              <Text style={styles.disclaimerText}>
                This information is not a medical diagnosis and should not replace professional medical advice. Always
                consult with a qualified healthcare provider for proper diagnosis and treatment.
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="share-outline" size={20} color="#2E8B57" />
                <Text style={styles.actionButtonText}>Share Report</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="save-outline" size={20} color="#2E8B57" />
                <Text style={styles.actionButtonText}>Save to Vault</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Error */}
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

  // Header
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

  // Input Cards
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

  label: { fontSize: 14, fontWeight: "700", color: "#374151", marginBottom: 8 },
  helpText: { fontSize: 12, color: "#6b7280", marginBottom: 8 },

  // Chips
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#eef7f0",
    borderWidth: 1,
    borderColor: "#d6eadb",
  },
  chipActive: { backgroundColor: "#2E8B57", borderColor: "#2E8B57" },
  chipText: { fontSize: 13, color: "#2E8B57", fontWeight: "600" },
  chipTextActive: { color: "#fff" },

  // Tags for quick symptoms
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "#cfe9d7",
    borderWidth: 1,
    backgroundColor: "#f0faf3",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  tagText: { color: "#2E8B57", fontWeight: "600", marginLeft: 4, fontSize: 12.5 },

  // Inputs
  textArea: {
    borderWidth: 1,
    borderColor: "#e1e5e9",
    borderRadius: 12,
    padding: 12,
    minHeight: 110,
    textAlignVertical: "top",
    fontSize: 15,
    color: "#111827",
  },
  input: {
    borderWidth: 1,
    borderColor: "#e1e5e9",
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: "#111827",
  },

  // CTA
  ctaButtonWrapper: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
    marginTop: 6,
    marginBottom: 6,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  ctaText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  // Results Section
  resultsSection: {
    marginTop: 20,
    marginBottom: 30,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 8,
  },

  // Result Cards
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
    marginBottom: 12,
  },
  cardContent: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
    marginLeft: 28,
  },

  // Lists
  listContainer: {
    marginLeft: 28,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#2E8B57",
    marginTop: 7,
    marginRight: 10,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },

  // Medicine Items
  medicineItem: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#9C27B0",
  },
  medicineHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  medicineName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginLeft: 6,
  },

  // Dosage Items
  dosageItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
  },
  dosageNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FF5722",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  dosageNumberText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  dosageText: {
    flex: 1,
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
  },

  // Note Card
  noteCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#607D8B",
  },
  noteText: {
    fontSize: 14,
    color: "#37474F",
    lineHeight: 20,
    marginLeft: 28,
    fontStyle: "italic",
  },

  // Disclaimer Card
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

  // Action Buttons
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
})
