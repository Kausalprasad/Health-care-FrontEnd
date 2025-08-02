import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function VaultMenu({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Vault</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("CreateVaultId")}
      >
        <Text style={styles.buttonText}>Create Vault ID</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("LoginVaultId")}
      >
        <Text style={styles.buttonText}>Login Vault ID</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  button: { backgroundColor: "#2E8B57", padding: 15, borderRadius: 8, marginTop: 10 },
  buttonText: { color: "#fff", fontWeight: "bold" },
});
