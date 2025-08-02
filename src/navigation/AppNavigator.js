import React, { useContext } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LandingScreen from "../screens/Landing/LandingScreen";
import LoginScreen from "../screens/Auth/LoginScreen";
import SignupScreen from "../screens/Auth/SignupScreen";
import DashboardScreen from "../screens/Dashboard/DashboardScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen/ForgotPasswordScreen";
import { AuthContext } from "../context/AuthContext";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user } = useContext(AuthContext);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="DashboardScreen" component={DashboardScreen} />
      ) : (
        <>
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          {/* <Stack.Screen name="VaultMenu" component={VaultMenu} />
<Stack.Screen name="CreateVaultId" component={CreateVaultId} />
<Stack.Screen name="LoginVaultId" component={LoginVaultId} />
<Stack.Screen name="VaultDashboard" component={VaultDashboard} /> */}

          
        </>
      )}
    </Stack.Navigator>
  );
}
