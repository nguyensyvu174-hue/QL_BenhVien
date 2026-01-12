//import AppProvider from "context/app.context";
import AppProvider from "@/context/app.context";
import { DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { ErrorBoundaryProps, Stack } from "expo-router";
import { Button, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { RootSiblingParent } from 'react-native-root-siblings';
import { SafeAreaView } from "react-native-safe-area-context";
//import { APP_COLOR } from "@/utils/constant";


export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingHorizontal: 10, gap: 15 }}>
        <View style={{
          backgroundColor: "#333", padding: 10,
          borderRadius: 3, gap: 10
        }}>
          <Text style={{ color: "red", fontSize: 20 }}>
            Something went wrong
          </Text>
          <Text style={{ color: "#fff" }}>{error.message}</Text>
        </View>
        <Button title="Try Again ?" onPress={retry} />
      </View>
    </SafeAreaView>
  );
}
const RootLayout = () => {
  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: 'white',
    },
  };

  return (
    <GestureHandlerRootView>
      <RootSiblingParent>
        <AppProvider>
          {/* <SafeAreaView style={{ flex: 1 }}> */}
          <ThemeProvider value={navTheme}>
            <Stack
              screenOptions={{
                headerTintColor: 'white',
                headerTitleStyle: {
                  color: 'black'
                },

              }}
            >
              <Stack.Screen
                name="index"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/authUser"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/verify"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/info"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/ChangePasswordScreen"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/UpdatePatientScreen"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/forgot-password"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/verify-reset-code"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/reset-password"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/welcome"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(auth)/search"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(tabs)"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(booking)/home"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(booking)/deparment"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(booking)/doctor"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="(booking)/DoctorReviewsScreen"
                options={{ headerShown: false }}
              />




            </Stack>
          </ThemeProvider>
          {/* </SafeAreaView> */}
        </AppProvider>
      </RootSiblingParent>
    </GestureHandlerRootView>
  )
}

export default RootLayout;