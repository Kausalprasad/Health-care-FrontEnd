import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { auth, db } from "../../services/firebase";
import { doc, getDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";

export default function LoginVaultId({ navigation }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const loginVault = async () => {
    const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
    if (!snap.exists() || !snap.data().vault) return Alert.alert("No Vault found");

    const vault = snap.data().vault;

    if (vault.email === email && bcrypt.compareSync(pass, vault.password)) {
      Alert.alert("Vault Login success");
      navigation.navigate("VaultDashboard");
    } else {
      Alert.alert("Invalid credentials");
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Login Vault ID</Text>
      <TextInput placeholder="Vault Email" onChangeText={setEmail} />
      <TextInput placeholder="Vault Password" secureTextEntry onChangeText={setPass} />
      <TouchableOpacity onPress={loginVault}>
        <Text>Login</Text>
      </TouchableOpacity>
    </View>
  );
}
