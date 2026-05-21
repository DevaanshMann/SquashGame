import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { RootStackParamList, MainTabParamList } from './types';
import { Colors } from '../theme';
import { AppContext } from '../store/userStore';

import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import RoutinesScreen from '../screens/RoutinesScreen';
import ProgressScreen from '../screens/ProgressScreen';
import LibraryScreen from '../screens/LibraryScreen';
import SetupTrainingScreen from '../screens/SetupTrainingScreen';
import GetReadyScreen from '../screens/GetReadyScreen';
import ActiveTrainingScreen from '../screens/ActiveTrainingScreen';
import SessionSummaryScreen from '../screens/SessionSummaryScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Train: '🏃',
    Routines: '📋',
    Progress: '📊',
    Library: '📚',
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20 }}>{icons[name]}</Text>
      <Text style={{
        fontSize: 10,
        color: focused ? Colors.primary : Colors.grey,
        fontWeight: focused ? '700' : '400',
        marginTop: 2,
      }}>{name}</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.greyLight,
          borderTopWidth: 1,
          height: 75,
          paddingBottom: 10,
          paddingTop: 5,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Train"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Train" focused={focused} /> }}
      />
      <Tab.Screen
        name="Routines"
        component={RoutinesScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Routines" focused={focused} /> }}
      />
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Progress" focused={focused} /> }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="Library" focused={focused} /> }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { state } = useContext(AppContext);
  const initialRoute = state.profile.onboardingComplete ? 'MainTabs' : 'Onboarding';
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initialRoute} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="SetupTraining" component={SetupTrainingScreen} />
        <Stack.Screen
          name="GetReady"
          component={GetReadyScreen}
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          name="ActiveTraining"
          component={ActiveTrainingScreen}
          options={{ animation: 'fade', gestureEnabled: false }}
        />
        <Stack.Screen name="SessionSummary" component={SessionSummaryScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
