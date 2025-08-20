import React, { useContext } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LandingScreen from "../screens/Landing/LandingScreen";
import LoginScreen from "../screens/Auth/LoginScreen";
import SignupScreen from "../screens/Auth/SignupScreen";
import DashboardScreen from "../screens/Dashboard/DashboardScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen/ForgotPasswordScreen";
import { AuthContext } from "../context/AuthContext";
import SymptomCheckerScreen from "../screens/Model/SymptomCheckerScreen";
import NailAnalysisScreen from "../screens/Model/NailAnalysisScreen";
import HealthGamesScreen from "../screens/HealthGames/HealthGamesScreen";
import BreathingGameScreen from "../screens/HealthGames/Games/BreathingGameScreen";
import ResultsScreen from "../screens/HealthGames/Games/ResultsScreen";
import EyeBubblesGameScreen from "../screens/HealthGames/Games/EyeBubblesGameScreen";
import AIDoctorScreen from "../screens/Model/AIDoctorScreen";
import TongueDiseaseCheckerScreen from "../screens/Model/TongueDiseaseCheckerScreen";
import ChatbotScreen from "../screens/Model/ChatbotScreen";




// Vault Screens
import VaultMenu from "../screens/Vault/VaultMenu";
import CreateVaultId from "../screens/Vault/CreateVaultId";
import LoginVaultId from "../screens/Vault/LoginVaultId";
import VaultDashboard from "../screens/Vault/VaultDashboard";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user } = useContext(AuthContext);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
  {user ? (
    <>
      <Stack.Screen name="DashboardScreen" component={DashboardScreen} />
      <Stack.Screen name="VaultMenu" component={VaultMenu} />
      <Stack.Screen name="CreateVaultId" component={CreateVaultId} />
      <Stack.Screen name="LoginVaultId" component={LoginVaultId} />
      <Stack.Screen name="VaultDashboard" component={VaultDashboard} />
    </>
  ) : (
    <>
      <Stack.Screen name="Landing" component={LandingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    </>
  )}

  {/* ✅ Available in both cases */}
  <Stack.Screen name="SymptomChecker" component={SymptomCheckerScreen} />
  <Stack.Screen name="NailAnalysis" component={NailAnalysisScreen} />
  <Stack.Screen name="AIDoctor" component={AIDoctorScreen} />
  <Stack.Screen name="TongueDiseaseChecker" component={TongueDiseaseCheckerScreen} />
   <Stack.Screen name="HealthGames" component={HealthGamesScreen} />
   <Stack.Screen name="BreathingGameScreen" component={BreathingGameScreen} />
<Stack.Screen name="ResultsScreen" component={ResultsScreen} />
  <Stack.Screen name="EyeBubblesGameScreen" component={EyeBubblesGameScreen} />
  <Stack.Screen name="ChatbotScreen" component={ChatbotScreen} />
</Stack.Navigator>

  );
}
