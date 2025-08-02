"use client"

import { useContext, useState } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Alert,
  Dimensions,
} from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons } from "@expo/vector-icons"
import { AuthContext } from "../../context/AuthContext"

const { width } = Dimensions.get("window")

export default function DashboardScreen() {
  const { logout, user } = useContext(AuthContext)
  const [healthData, setHealthData] = useState({
    heartRate: 72,
    bloodPressure: "120/80",
    steps: 8547,
    sleep: 7.5,
  })
  const [aiInsights, setAiInsights] = useState([
    "Your heart rate is within normal range",
    "Consider increasing daily water intake",
    "Sleep pattern shows good consistency",
  ])

  const quickActions = [
    {
      id: 1,
      title: "AI Health Check",
      subtitle: "Get instant health analysis",
      icon: "medical",
      color: "#FF6B6B",
      action: () => handleAIHealthCheck(),
    },
    {
      id: 2,
      title: "Symptom Checker",
      subtitle: "AI-powered diagnosis",
      icon: "search",
      color: "#4ECDC4",
      action: () => handleSymptomChecker(),
    },
    {
      id: 3,
      title: "Ask AI Doctor",
      subtitle: "24/7 AI consultation",
      icon: "chatbubbles",
      color: "#45B7D1",
      action: () => handleAIDoctor(),
    },
    {
      id: 4,
      title: "Health Insights",
      subtitle: "Personalized recommendations",
      icon: "analytics",
      color: "#96CEB4",
      action: () => handleHealthInsights(),
    },
  ]

  const handleAIHealthCheck = () => {
    Alert.alert("AI Health Check", "This will analyze your current health data using AI. Would you like to proceed?", [
      { text: "Cancel", style: "cancel" },
      { text: "Analyze", onPress: () => console.log("AI Health Check initiated") },
    ])
  }

  const handleSymptomChecker = () => {
    Alert.alert("Symptom Checker", "Describe your symptoms and get AI-powered preliminary diagnosis.", [
      { text: "Cancel", style: "cancel" },
      { text: "Start", onPress: () => console.log("Symptom Checker opened") },
    ])
  }

  const handleAIDoctor = () => {
    Alert.alert("AI Doctor Consultation", "Start a conversation with our AI health assistant.", [
      { text: "Cancel", style: "cancel" },
      { text: "Chat Now", onPress: () => console.log("AI Doctor chat opened") },
    ])
  }

  const handleHealthInsights = () => {
    Alert.alert("Health Insights", "View personalized health recommendations based on your data.", [
      { text: "Cancel", style: "cancel" },
      { text: "View", onPress: () => console.log("Health Insights opened") },
    ])
  }

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: logout },
    ])
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />
      <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
           <TouchableOpacity onPress={() => navigation.navigate("VaultMenu")}>
  <Ionicons name="person" size={30} color="#fff" />
</TouchableOpacity>
            <View style={styles.welcomeText}>
              <Text style={styles.welcomeTitle}>Welcome back!</Text>
              <Text style={styles.userName}>{user?.displayName || user?.email || "User"}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Health Stats Cards */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Today's Health Stats</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: "#FF6B6B" }]}>
              <Ionicons name="heart" size={24} color="#fff" />
              <Text style={styles.statValue}>{healthData.heartRate}</Text>
              <Text style={styles.statLabel}>BPM</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#4ECDC4" }]}>
              <Ionicons name="fitness" size={24} color="#fff" />
              <Text style={styles.statValue}>{healthData.bloodPressure}</Text>
              <Text style={styles.statLabel}>BP</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#45B7D1" }]}>
              <Ionicons name="walk" size={24} color="#fff" />
              <Text style={styles.statValue}>{healthData.steps.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Steps</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: "#96CEB4" }]}>
              <Ionicons name="moon" size={24} color="#fff" />
              <Text style={styles.statValue}>{healthData.sleep}h</Text>
              <Text style={styles.statLabel}>Sleep</Text>
            </View>
          </View>
        </View>

        {/* AI Insights */}
        <View style={styles.insightsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>AI Health Insights</Text>
            <Ionicons name="sparkles" size={20} color="#2E8B57" />
          </View>
          <View style={styles.insightsCard}>
            {aiInsights.map((insight, index) => (
              <View key={index} style={styles.insightItem}>
                <View style={styles.insightIcon}>
                  <Ionicons name="bulb" size={16} color="#2E8B57" />
                </View>
                <Text style={styles.insightText}>{insight}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>AI Health Services</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action) => (
              <TouchableOpacity key={action.id} style={styles.actionCard} onPress={action.action} activeOpacity={0.8}>
                <LinearGradient colors={[action.color, `${action.color}CC`]} style={styles.actionGradient}>
                  <Ionicons name={action.icon} size={28} color="#fff" />
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activityContainer}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Health Check Completed</Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="chatbubble" size={20} color="#2196F3" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>AI Consultation</Text>
                <Text style={styles.activityTime}>Yesterday</Text>
              </View>
            </View>
            <View style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <Ionicons name="analytics" size={20} color="#FF9800" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Health Report Generated</Text>
                <Text style={styles.activityTime}>3 days ago</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Emergency Button */}
        <View style={styles.emergencyContainer}>
          <TouchableOpacity style={styles.emergencyButton} activeOpacity={0.8}>
            <LinearGradient colors={["#FF4444", "#CC0000"]} style={styles.emergencyGradient}>
              <Ionicons name="warning" size={24} color="#fff" />
              <Text style={styles.emergencyText}>Emergency Contact</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  welcomeText: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  logoutButton: {
    padding: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 25,
    marginLeft:-40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2E8B57",
    marginBottom: 15,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  statsContainer: {
    marginTop: 20,
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
  },
  insightsContainer: {
    marginBottom: 30,
  },
  insightsCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  insightIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(46, 139, 87, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },
  actionsContainer: {
    marginBottom: 30,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  actionCard: {
    width: (width - 60) / 2,
    marginBottom: 15,
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  actionGradient: {
    padding: 20,
    alignItems: "center",
    minHeight: 120,
    justifyContent: "center",
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
    textAlign: "center",
  },
  actionSubtitle: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
    textAlign: "center",
  },
  activityContainer: {
    marginBottom: 30,
  },
  activityCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  activityIcon: {
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  activityTime: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  emergencyContainer: {
    marginBottom: 30,
  },
  emergencyButton: {
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#FF4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  emergencyGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
  },
  emergencyText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginLeft: 10,
  },
})
