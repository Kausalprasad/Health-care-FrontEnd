import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// --- Colors ---
const COLORS_DARK = ["#1d4ed8", "#059669", "#b45309", "#b91c1c", "#6d28d9"];
const COLORS_LIGHT = ["#fde68a", "#bbf7d0", "#c7d2fe", "#fecaca", "#fca5a5"];
const LEVELS = 5;
const levelsConfig = {
  1: { speed: 2600, colors: COLORS_DARK, scoreTarget: 100, count: 2 },
  2: { speed: 1800, colors: [...COLORS_DARK, COLORS_LIGHT[0]], scoreTarget: 250, count: 3 },
  3: { speed: 1400, colors: [...COLORS_DARK, ...COLORS_LIGHT.slice(0, 3)], scoreTarget: 400, count: 4 },
  4: { speed: 1100, colors: [...COLORS_DARK, ...COLORS_LIGHT.slice(0, 4)], scoreTarget: 600, count: 5 },
  5: { speed: 850, colors: [...COLORS_DARK, ...COLORS_LIGHT], scoreTarget: 800, count: 6 }, // final target!
};

const { width, height } = Dimensions.get("window");
let nextId = 1;

export default function EyeBubblesGameScreen() {
  const [isRunning, setIsRunning] = useState(false);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [bubbles, setBubbles] = useState([]);
  const [gameOver, setGameOver] = useState(false);
  const spawnTimerRef = useRef(null);

  // ---- Multi bubbles, safe placement/no overlap ----
  function spawnBubbleSafe(existingBubbles, config) {
    let tries = 0, maxTries = 20;
    let radius = Math.floor(Math.random() * 22) + 32;
    let xPadding = radius + 8;
    let x = Math.max(
      xPadding,
      Math.floor(Math.random() * (width - xPadding * 2)) + xPadding
    );
    while (tries < maxTries) {
      let collision = existingBubbles.some(b =>
        Math.abs(b.x - x) < (b.radius + radius + 8)
      );
      if (!collision) break;
      x = Math.max(
        xPadding,
        Math.floor(Math.random() * (width - xPadding * 2)) + xPadding
      );
      tries++;
    }
    return { x, radius };
  }

  function spawnBubbles() {
    const config = levelsConfig[level];
    let currentBubbles = bubbles;
    let newBubs = [];
    for (let i = 0; i < config.count; i++) {
      const { x, radius } = spawnBubbleSafe([...currentBubbles, ...newBubs], config);
      const color = config.colors[Math.floor(Math.random() * config.colors.length)];
      const animY = new Animated.Value(0);
      const animOpacity = new Animated.Value(1);
      const travel = height - 90;
      const duration = config.speed;
      const id = nextId++;
      newBubs.push({ id, x, radius, color, animY, animOpacity });
    }
    setBubbles(prev => [...prev, ...newBubs]);
    newBubs.forEach(bub => {
      Animated.timing(bub.animY, {
        toValue: -(height - 90),
        duration: config.speed,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished) removeBubble(bub.id);
      });
    });
  }

  // ---- Bubble spawn timer, only if not gameOver ----
  useEffect(() => {
    if (isRunning && !gameOver) {
      function spawnLoop() {
        spawnBubbles();
        spawnTimerRef.current = setTimeout(spawnLoop, levelsConfig[level].speed);
      }
      spawnLoop();
    }
    return () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    };
  }, [isRunning, level, gameOver]);

  // ---- Auto level-up & gameOver ----
  useEffect(() => {
    if (
      isRunning &&
      level < LEVELS &&
      score >= levelsConfig[level].scoreTarget
    ) {
      setLevel(lv => lv + 1);
      setBubbles([]);
    }
    // GAME OVER
    if (
      isRunning &&
      level === LEVELS &&
      score >= levelsConfig[LEVELS].scoreTarget
    ) {
      setIsRunning(false);
      setGameOver(true);
      setBubbles([]);
    }
  }, [score, level, isRunning]);

  // ---- Tap to pop ----
  function onPop(id) {
    const b = bubbles.find(b => b.id === id);
    if (!b) return;
    Animated.timing(b.animOpacity, {
      toValue: 0,
      duration: 170,
      useNativeDriver: false,
    }).start(() => {
      setScore(s => s + level * 10);
      removeBubble(id);
    });
  }
  function removeBubble(id) {
    setBubbles(prev => prev.filter((b) => b.id !== id));
  }

  // ---- Reset ----
  function resetGame() {
    setIsRunning(false);
    setBubbles([]);
    setScore(0);
    setLevel(1);
    setGameOver(false);
    if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
  }

  return (
    <LinearGradient colors={["#2E8B57", "#20B2AA"]} style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Bubble Pop Game</Text>
        </View>
        {/* Level/Score Bar */}
        <View style={styles.levelBar}>
          <Text style={styles.levelText}>
            Level {level} / {LEVELS}
            {level < LEVELS && (
              <Text style={{ color: "#f59e0b" }}>
                {"  "}↗️ Next: {levelsConfig[level].scoreTarget} pts
              </Text>)
            }
            {level === LEVELS && !gameOver && (
              <Text style={{ color: "#b91c1c" }}>{"  "}END: {levelsConfig[LEVELS].scoreTarget} pts</Text>
            )}
          </Text>
        </View>
        <View style={styles.scoreBox}>
          <Ionicons name="trophy-outline" size={20} color="#197650" />
          <Text style={styles.scoreText}>Score: {score}</Text>
        </View>
        {/* Controls */}
        <View style={styles.controls}>
          {!isRunning && !gameOver ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={() => { resetGame(); setIsRunning(true); }}>
              <Ionicons name="play" size={20} color="#fff" />
              <Text style={styles.primaryBtnText}>Start</Text>
            </TouchableOpacity>
          ) : (
            !gameOver &&
            <TouchableOpacity style={styles.primaryBtn} onPress={resetGame}>
              <Ionicons name="stop" size={20} color="#fff" />
              <Text style={styles.primaryBtnText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>
        {/* Bubbles */}
        <View style={styles.stage}>
          {bubbles.map((b) => (
            <Animated.View
              key={b.id}
              style={[
                styles.bubbleWrap,
                {
                  left: b.x - b.radius,
                  bottom: 0,
                  width: b.radius * 2,
                  height: b.radius * 2,
                  transform: [{ translateY: b.animY }],
                  opacity: b.animOpacity,
                },
              ]}
            >
              <Pressable onPress={() => onPop(b.id)} style={{ flex: 1 }}>
                <View
                  style={{
                    width: b.radius * 2,
                    height: b.radius * 2,
                    borderRadius: b.radius,
                    backgroundColor: b.color,
                    borderWidth: 2,
                    borderColor: "#fff",
                    elevation: 5,
                  }}
                />
              </Pressable>
            </Animated.View>
          ))}
        </View>
        {/* Game Over Modal */}
        {gameOver && (
          <View style={styles.modalOverlay}>
            <View style={styles.resultBox}>
              <Text style={styles.resultTitle}>🎉 Game Over!</Text>
              <Text style={styles.resultScore}>Final Score: {score}</Text>
              <TouchableOpacity
                style={styles.resultBtn}
                onPress={resetGame}
              >
                <Text style={{ color: "#fff", fontWeight: "bold" }}>Play Again</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

// --- Styles ---
const styles = StyleSheet.create({
  safe: { flex: 1, paddingHorizontal: 10, backgroundColor: "transparent" },
  header: { padding: 18, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  headerTitle: { color: "#fff", fontSize: 23, fontWeight: "bold" },
  levelBar: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  levelText: { fontSize: 16, color: "#26574a", fontWeight: "700", backgroundColor: "#eaf9f2", padding: 9, borderRadius: 9, marginHorizontal: 8, marginBottom:2 },
  scoreBox: { flexDirection:"row", alignItems:"center", justifyContent:"center", backgroundColor:"#eaf9f2", borderRadius:10, paddingVertical:8, paddingHorizontal:12, marginBottom:6, },
  scoreText: { fontWeight:"800", fontSize:16, marginLeft:7, color:"#197650" },
  controls: { flexDirection: "row", justifyContent: "center", marginBottom: 12, marginTop: 2 },
  primaryBtn: { flexDirection:"row", alignItems:"center", backgroundColor:"#166534", paddingHorizontal:26, paddingVertical:12, borderRadius:12 },
  primaryBtnText: { color:"#fff", fontWeight:"bold", fontSize:16, marginLeft:10 },
  stage: { flex:1, backgroundColor:"#f6fbf8", borderRadius:16, marginTop:6, overflow:"hidden", position:"relative" },
  bubbleWrap: { position:"absolute", zIndex:2 },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 99,
  },
  resultBox: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 40,
    alignItems: "center",
  },
  resultTitle: { fontSize: 26, fontWeight: "bold", color: "#197650", marginBottom: 16 },
  resultScore: { fontSize: 22, fontWeight: "700", color: "#b41c1c", marginBottom: 22 },
  resultBtn: { backgroundColor: "#166534", paddingHorizontal: 32, paddingVertical: 12, borderRadius: 10 },
});
