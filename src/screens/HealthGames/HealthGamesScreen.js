import React, { useState } from "react"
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

const { width } = Dimensions.get("window")

export default function HealthGamesDashboard({ navigation }) {
  // User stats
  const [userStats, setUserStats] = useState({
    totalScore: 15420,
    gamesPlayed: 47,
    achievements: 12,
    streak: 5,
    coins: 890,
  })

  // Health Games Data (6 games only)
  // Replaced "Brain Boost" with Eye Focus (Bubble Pop)
  const [healthGames, setHealthGames] = useState([
    {
      id: 1,
      title: "Fitness Fighter",
      subtitle: "Exercise challenges",
      icon: "fitness",
      color: "#FF6B6B",
      difficulty: "Medium",
      playTime: "10-15 min",
      bestScore: 2450,
      isNew: false,
    },
    {
      id: 2,
      title: "Eye Focus",
      subtitle: "Bubble pop training",
      icon: "eye",
      color: "#6D28D9",
      difficulty: "Medium",
      playTime: "3-6 min",
      bestScore: 0,
      isNew: true,
    },
    {
      id: 3,
      title: "Nutrition Quest",
      subtitle: "Healthy eating game",
      icon: "restaurant",
      color: "#45B7D1",
      difficulty: "Easy",
      playTime: "8-12 min",
      bestScore: 3200,
      isNew: false,
    },
    {
      id: 4,
      title: "Sleep Sanctuary",
      subtitle: "Relaxation games",
      icon: "moon",
      color: "#96CEB4",
      difficulty: "Easy",
      playTime: "15-20 min",
      bestScore: 1650,
      isNew: false,
    },
    {
      id: 5,
      title: "Heart Hero",
      subtitle: "Cardio challenges",
      icon: "heart",
      color: "#FF9800",
      difficulty: "Medium",
      playTime: "6-10 min",
      bestScore: 2100,
      isNew: false,
    },
    {
      id: 6,
      title: "Breathing Buddy",
      subtitle: "Guided breath session",
      icon: "leaf",
      color: "#2E8B57",
      difficulty: "Easy",
      playTime: "3-8 min",
      bestScore: 0,
      isNew: true,
    },
  ])

  // Daily Challenges (simplified)
  const [dailyChallenges, setDailyChallenges] = useState([
    {
      id: 1,
      title: "Morning Workout",
      description: "Complete 3 fitness games",
      progress: 2,
      total: 3,
      reward: 50,
      completed: false,
    },
    {
      id: 2,
      title: "Brain Training",
      description: "Score 2000+ in Brain Boost",
      progress: 1890,
      total: 2000,
      reward: 75,
      completed: false,
    },
    {
      id: 3,
      title: "Healthy Eating",
      description: "Play Nutrition Quest 2 times",
      progress: 2,
      total: 2,
      reward: 40,
      completed: true,
    },
  ])

  // Map game title to a route
  const routeForGame = (title) => {
    if (title === "Breathing Buddy") return { name: "BreathingGameScreen" }
    if (title === "Eye Focus") return { name: "EyeBubblesGameScreen" }
    // All other games go to a placeholder screen for now
    return { name: "GamePlaceholder", params: { title } }
  }

  const handleGameStart = (gameName) => {
    const route = routeForGame(gameName)
    navigation.navigate(route.name, route.params)
  }

  const handleChallengeComplete = (challengeId) => {
    setDailyChallenges((prev) =>
      prev.map((challenge) =>
        challenge.id === challengeId ? { ...challenge, completed: true, progress: challenge.total } : challenge,
      ),
    )
    setUserStats((prev) => ({ ...prev, coins: prev.coins + 50 }))
    Alert.alert("🎉 Challenge Complete!", "You earned 50 coins!")
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2E8B57" />

      {/* Header */}
      <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={styles.header}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={styles.headerTitleText}>Health Games</Text>
            <Text style={styles.headerSubtitle}>Play & Stay Healthy</Text>
          </View>
          <TouchableOpacity style={styles.settingsButton}>
            <Ionicons name="game-controller" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Player Stats */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Your Gaming Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="trophy" size={24} color="#2E8B57" />
              <Text style={styles.statValue}>{userStats.totalScore.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Score</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="game-controller" size={24} color="#2E8B57" />
              <Text style={styles.statValue}>{userStats.gamesPlayed}</Text>
              <Text style={styles.statLabel}>Games Played</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="medal" size={24} color="#2E8B57" />
              <Text style={styles.statValue}>{userStats.achievements}</Text>
              <Text style={styles.statLabel}>Achievements</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="diamond" size={24} color="#FFD700" />
              <Text style={styles.statValue}>{userStats.coins}</Text>
              <Text style={styles.statLabel}>Coins</Text>
            </View>
          </View>
        </View>

        {/* Daily Challenges */}
        <View style={styles.challengesContainer}>
          <Text style={styles.sectionTitle}>Daily Challenges</Text>
          <View style={styles.challengesCard}>
            {dailyChallenges.map((challenge) => (
              <TouchableOpacity
                key={challenge.id}
                style={[styles.challengeItem, challenge.completed && styles.challengeCompleted]}
                onPress={() => !challenge.completed && handleChallengeComplete(challenge.id)}
                activeOpacity={0.8}
              >
                <View style={styles.challengeContent}>
                  <Text style={[styles.challengeTitle, challenge.completed && styles.challengeTextCompleted]}>
                    {challenge.title}
                  </Text>
                  <Text style={styles.challengeDescription}>{challenge.description}</Text>
                  <View style={styles.challengeProgressBar}>
                    <View
                      style={{
                        height: "100%",
                        borderRadius: 2,
                        width: `${(challenge.progress / challenge.total) * 100}%`,
                        backgroundColor: challenge.completed ? "#4CAF50" : "#2E8B57",
                      }}
                    />
                  </View>
                  <Text style={styles.challengeProgressText}>
                    {challenge.progress}/{challenge.total}
                  </Text>
                </View>
                <View style={styles.challengeReward}>
                  <Text style={styles.rewardText}>+{challenge.reward}</Text>
                  <Ionicons name="diamond" size={16} color="#FFD700" />
                </View>
                {challenge.completed && <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Health Games Grid */}
        <View style={styles.gamesContainer}>
          <Text style={styles.sectionTitle}>Health Games Collection</Text>
          <View style={styles.gamesGrid}>
            {healthGames.map((game) => (
              <TouchableOpacity
                key={game.id}
                style={styles.gameCard}
                onPress={() => handleGameStart(game.title)}
                activeOpacity={0.8}
              >
                <LinearGradient colors={[game.color, `${game.color}CC`]} style={styles.gameCardGradient}>
                  {game.isNew && (
                    <View style={styles.newBadge}>
                      <Text style={styles.newBadgeText}>NEW</Text>
                    </View>
                  )}

                  <View style={styles.gameIconContainer}>
                    <Ionicons name={game.icon} size={32} color="#fff" />
                  </View>

                  <Text style={styles.gameTitle}>{game.title}</Text>
                  <Text style={styles.gameSubtitle}>{game.subtitle}</Text>

                  <View style={styles.gameInfo}>
                    <View style={styles.gameInfoRow}>
                      <Ionicons name="time-outline" size={14} color="rgba(255,255,255,0.8)" />
                      <Text style={styles.gameInfoText}>{game.playTime}</Text>
                    </View>
                    <View style={styles.gameInfoRow}>
                      <Ionicons name="trophy-outline" size={14} color="rgba(255,255,255,0.8)" />
                      <Text style={styles.gameInfoText}>{game.bestScore}</Text>
                    </View>
                  </View>

                  <View style={styles.difficultyBadge}>
                    <Text style={styles.difficultyText}>{game.difficulty}</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
              <View style={styles.actionIcon}>
                <Ionicons name="trophy" size={24} color="#2E8B57" />
              </View>
              <Text style={styles.actionTitle}>Leaderboard</Text>
              <Text style={styles.actionSubtitle}>View rankings</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard} activeOpacity={0.8}>
              <View style={styles.actionIcon}>
                <Ionicons name="medal" size={24} color="#2E8B57" />
              </View>
              <Text style={styles.actionTitle}>Achievements</Text>
              <Text style={styles.actionSubtitle}>View progress</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Floating Play Button (quick start Breathing Buddy) */}
      <TouchableOpacity style={styles.playButton} activeOpacity={0.8} onPress={() => handleGameStart("Breathing Buddy")}>
        <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={styles.playButtonGradient}>
          <Ionicons name="play" size={30} color="#fff" />
        </LinearGradient>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f7fa" },
  header: {
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 8,
  },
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
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#2E8B57", marginBottom: 15 },

  // Stats Section
  statsContainer: { marginTop: 20, marginBottom: 30 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  statCard: {
    width: (width - 60) / 2,
    backgroundColor: "#fff",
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
  statValue: { fontSize: 22, fontWeight: "bold", color: "#333", marginTop: 8 },
  statLabel: { fontSize: 12, color: "#666", marginTop: 4 },

  // Challenges Section
  challengesContainer: { marginBottom: 30 },
  challengesCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  challengeItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  challengeCompleted: { opacity: 0.7 },
  challengeContent: { flex: 1 },
  challengeTitle: { fontSize: 16, fontWeight: "600", color: "#333", marginBottom: 4 },
  challengeTextCompleted: { textDecorationLine: "line-through", color: "#999" },
  challengeDescription: { fontSize: 12, color: "#666", marginBottom: 8 },
  challengeProgressBar: {
    height: 4,
    backgroundColor: "#e0e0e0",
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: 4,
  },
  challengeProgressText: { fontSize: 10, color: "#999" },
  challengeReward: { flexDirection: "row", alignItems: "center", marginLeft: 10 },
  rewardText: { fontSize: 12, fontWeight: "bold", color: "#FFD700", marginRight: 4 },

  // Games Section
  gamesContainer: { marginBottom: 30 },
  gamesGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gameCard: {
    width: (width - 50) / 2,
    marginBottom: 20,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  gameCardGradient: { padding: 20, minHeight: 200, position: "relative" },
  newBadge: { position: "absolute", top: 10, right: 10, backgroundColor: "#FF4444", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  newBadgeText: { fontSize: 10, fontWeight: "bold", color: "#fff" },
  gameIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  gameTitle: { fontSize: 16, fontWeight: "bold", color: "#fff", marginBottom: 4 },
  gameSubtitle: { fontSize: 12, color: "rgba(255, 255, 255, 0.8)", marginBottom: 15 },
  gameInfo: { marginBottom: 10 },
  gameInfoRow: { flexDirection: "row", alignItems: "center", marginBottom: 4 },
  gameInfoText: { fontSize: 11, color: "rgba(255, 255, 255, 0.8)", marginLeft: 4 },
  difficultyBadge: {
    position: "absolute",
    bottom: 15,
    right: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  difficultyText: { fontSize: 10, color: "#fff", fontWeight: "bold" },

  // Actions Section
  actionsContainer: { marginBottom: 30 },
  actionsGrid: { flexDirection: "row", justifyContent: "space-between" },
  actionCard: {
    width: (width - 50) / 2,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(46, 139, 87, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  actionTitle: { fontSize: 14, fontWeight: "bold", color: "#333", marginBottom: 4 },
  actionSubtitle: { fontSize: 12, color: "#666" },

  // Floating Play Button
  playButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: "hidden",
    shadowColor: "#2E8B57",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  playButtonGradient: { flex: 1, justifyContent: "center", alignItems: "center" },
})