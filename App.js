import {
  Inter_400Regular,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { Montserrat_800ExtraBold } from '@expo-google-fonts/montserrat';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import CourseDetailScreen from './src/screens/CourseDetailScreen';
import CoursesScreen     from './src/screens/CoursesScreen';
import GoalsScreen       from './src/screens/GoalsScreen';
import HomeScreen        from './src/screens/HomeScreen';
import LessonScreen      from './src/screens/LessonScreen';
import OnboardingScreen  from './src/screens/OnboardingScreen';
import ProfileScreen     from './src/screens/ProfileScreen';
import QuizResultScreen  from './src/screens/QuizResultScreen';
import QuizScreen        from './src/screens/QuizScreen';
import { useUserStore }  from './src/store/userStore';
import { C, F }          from './src/theme/tokens';

// Keep the native splash screen visible while fonts + store load
SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ─── Tab Icons ────────────────────────────────────────────────
function IcoHome({ color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
      <Path d="M9 22V12h6v10" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
    </Svg>
  );
}
function IcoBook({ color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 19.5A2.5 2.5 0 016.5 17H20" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" stroke={color} strokeWidth="1.5"/>
    </Svg>
  );
}
function IcoTarget({ color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="6"  stroke={color} strokeWidth="1.5"/>
      <Circle cx="12" cy="12" r="2"  fill={color}/>
    </Svg>
  );
}
function IcoUser({ color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth="1.5"/>
    </Svg>
  );
}

// ─── Courses Stack ────────────────────────────────────────────
function CoursesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CoursesList"   component={CoursesScreen} />
      <Stack.Screen name="CourseDetail"  component={CourseDetailScreen} />
      <Stack.Screen name="Lesson"        component={LessonScreen} />
      <Stack.Screen name="Quiz"          component={QuizScreen} />
      <Stack.Screen name="QuizResult"    component={QuizResultScreen} />
    </Stack.Navigator>
  );
}

// ─── Bottom Tabs ─────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: C.teal,
        tabBarInactiveTintColor: C.grey,
        tabBarStyle: {
          backgroundColor: C.white,
          borderTopColor: C.border,
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          height: Platform.OS === 'ios' ? 84 : 64,
          elevation: 10,
          shadowColor: C.navy,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontFamily: F.body,
          fontSize: 10,
          marginTop: 2,
        },
        tabBarIcon: ({ color }) => {
          if (route.name === 'Home')    return <IcoHome   color={color} size={22} />;
          if (route.name === 'Courses') return <IcoBook   color={color} size={22} />;
          if (route.name === 'Goals')   return <IcoTarget color={color} size={22} />;
          if (route.name === 'Profile') return <IcoUser   color={color} size={22} />;
        },
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen}    options={{ title: 'Accueil' }} />
      <Tab.Screen name="Courses" component={CoursesStack}  options={{ title: 'Cours' }} />
      <Tab.Screen name="Goals"   component={GoalsScreen}   options={{ title: 'Objectifs' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
    </Tab.Navigator>
  );
}

// ─── Root ─────────────────────────────────────────────────────
export default function App() {
  const hydrate     = useUserStore((s) => s.hydrate);
  const checkStreak = useUserStore((s) => s.checkStreak);
  const hydrated    = useUserStore((s) => s.hydrated);

  const [fontsLoaded, fontError] = useFonts({
    Montserrat_800ExtraBold,
    Inter_400Regular,
    Inter_600SemiBold,
    JetBrainsMono_500Medium,
  });

  useEffect(() => {
    hydrate().then(() => checkStreak());
  }, []);

  // Hide the native splash once both fonts and store are ready
  const ready = (fontsLoaded || !!fontError) && hydrated;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  // Return null while loading — native splash screen is covering the UI
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{ headerShown: false, animation: 'fade' }}
          initialRouteName="Onboarding"
        >
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Main"       component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
