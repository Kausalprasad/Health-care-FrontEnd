import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { auth, db } from "../../services/firebase";
import { doc, setDoc } from "firebase/firestore";
import bcrypt from "bcryptjs";

export default function CreateVaultId() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  const createVault = async () => {
    if (!email || !pass) return Alert.alert("Fill all fields");

    const hash = bcrypt.hashSync(pass, 10);

    await setDoc(doc(db, "users", auth.currentUser.uid), {
      vault: { email, password: hash },
    }, { merge: true });

    Alert.alert("Vault created successfully!");
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Create Vault ID</Text>
      <TextInput placeholder="Vault Email" onChangeText={setEmail} />
      <TextInput placeholder="Vault Password" secureTextEntry onChangeText={setPass} />
      <TouchableOpacity onPress={createVault}>
        <Text>Create</Text>
      </TouchableOpacity>
    </View>
  );
}
