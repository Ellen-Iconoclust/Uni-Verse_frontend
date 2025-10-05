import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Animated,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; // ✅ Correct Picker import
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Replace with your backend URL
const BACKEND_URL = 'https://uni-verse-backend.onrender.com';

export default function HomePage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Student');
  const [role, setRole] = useState<'student' | 'teacher' | null>(null);
  const [stats, setStats] = useState({ studyHours: 0, tasksDone: 0, notesShared: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [roleSelectOpen, setRoleSelectOpen] = useState(false);

  const [inputName, setInputName] = useState('');
  const [inputCollegeId, setInputCollegeId] = useState('');
  const [inputPassword, setInputPassword] = useState('');
  const [inputInstitution, setInputInstitution] = useState('');

  const slide = React.useRef(new Animated.Value(-320)).current;

  const institutionsCoimbatore = [
    'PSG College of Technology',
    'Coimbatore Institute of Technology',
    'Government College of Technology',
    'Sri Krishna College of Engineering and Technology',
    'Dayananda Sagar College of Engineering (Coimbatore campus?)',
  ];

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    Animated.timing(slide, {
      toValue: menuOpen ? 0 : -320,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [menuOpen]);

  const loadUserData = async () => {
    try {
      const name = await AsyncStorage.getItem('userName');
      const savedRole = await AsyncStorage.getItem('userRole');
      if (name) setUserName(name);
      if (savedRole === 'teacher') setRole('teacher');
      else if (savedRole === 'student') setRole('student');
      const savedStats = await AsyncStorage.getItem('userStats');
      if (savedStats) setStats(JSON.parse(savedStats));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const menuItems = [
    { id: 'notes', label: 'Notes Hub', icon: 'book', route: '/notes' },
    { id: 'tasks', label: 'Tasks', icon: 'checkbox', route: '/tasks' },
    { id: 'marketplace', label: 'Marketplace', icon: 'cart', route: '/marketplace' },
    { id: 'skills', label: 'Skill Swap', icon: 'swap-horizontal', route: '/skills' },
    { id: 'events', label: 'Event Calendar', icon: 'calendar', route: '/events' },
    { id: 'projects', label: 'Projects', icon: 'people', route: '/projects' },
    { id: 'login', label: 'Login', icon: 'log-in', route: null },
    { id: 'about', label: 'About', icon: 'information-circle', route: null },
  ];

  const onMenuItemPress = (item: { id: string; route: string | null }) => {
    setMenuOpen(false);
    if (item.id === 'about') {
      setTimeout(() => setAboutOpen(true), 220);
      return;
    }
    if (item.id === 'login') {
      setTimeout(() => setRoleSelectOpen(true), 220);
      return;
    }
    if (item.route) router.push(item.route);
  };

  const handleRoleSelect = (sel: 'student' | 'teacher') => {
    setRoleSelectOpen(false);
    setLoginOpen(true);
    setRole(sel);
  };

  const handleSubmitLogin = async () => {
    if (!inputName || !inputCollegeId || !inputPassword || !inputInstitution) {
      Alert.alert('Fill all fields');
      return;
    }

    try {
      const endpoint = `${BACKEND_URL}/api/${role}/register`;
      const body = {
        name: inputName,
        collegeId: inputCollegeId,
        password: inputPassword,
        institution: inputInstitution,
      };
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        Alert.alert('Error', data.error || 'Registration failed');
        return;
      }

      await AsyncStorage.setItem('userName', data.user.name);
      await AsyncStorage.setItem('userRole', role!);
      setUserName(data.user.name);

      Alert.alert('Success', `${role === 'student' ? 'Student' : 'Teacher'} logged in`);
      setLoginOpen(false);
    } catch (err) {
      console.error('Login error: ', err);
      Alert.alert('Error', 'Could not connect to backend');
    }
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeftRow}>
            <TouchableOpacity style={styles.hamburgerBtn} onPress={() => setMenuOpen(true)}>
              <LinearGradient
                colors={['#7c3aed', '#6d28d9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.hamburgerGradient}
              >
                <Ionicons name="menu" size={22} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.userName}>
                {userName} {role === 'teacher' ? '(Teacher)' : ''}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={['#7c3aed', '#2563eb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.studyHours}</Text>
            <Text style={styles.statLabel}>Study Hours</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.tasksDone}</Text>
            <Text style={styles.statLabel}>Tasks Done</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.notesShared}</Text>
            <Text style={styles.statLabel}>Notes Shared</Text>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {[
              { id: 'notes', title: 'Notes Hub', icon: 'book', route: '/notes', color: '#8b5cf6' },
              { id: 'tasks', title: 'Tasks', icon: 'checkbox', route: '/tasks', color: '#3b82f6' },
              { id: 'marketplace', title: 'Marketplace', icon: 'cart', route: '/marketplace', color: '#10b981' },
              { id: 'skills', title: 'Skill Swap', icon: 'swap-horizontal', route: '/skills', color: '#f59e0b' },
            ].map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickActionCard}
                onPress={() => router.push(action.route)}
              >
                <View style={[styles.iconContainer, { backgroundColor: action.color + '20' }]}>
                  <Ionicons name={action.icon} size={28} color={action.color} />
                </View>
                <Text style={styles.quickActionText}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Focus</Text>
          <View style={styles.focusCard}>
            <Ionicons name="flame" size={32} color="#f59e0b" />
            <View style={styles.focusContent}>
              <Text style={styles.focusTitle}>5 Day Streak! 🔥</Text>
              <Text style={styles.focusSubtitle}>Keep up the great work</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.exploreBtn} onPress={() => router.push('/explore')}>
          <LinearGradient
            colors={['#7c3aed', '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradientBtn}
          >
            <Text style={styles.exploreBtnText}>Explore All Features</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Side Menu */}
      <Modal visible={menuOpen} transparent animationType="none">
        <TouchableWithoutFeedback onPress={() => setMenuOpen(false)}>
          <View style={styles.menuOverlay} />
        </TouchableWithoutFeedback>

        <Animated.View style={[styles.sideMenu, { transform: [{ translateX: slide }] }]}>
          <View style={styles.menuHeader}>
            <Text style={styles.menuTitle}>Uni-Verse</Text>
            <TouchableOpacity onPress={() => setMenuOpen(false)}>
              <Ionicons name="close" size={22} color="#cbd5e1" />
            </TouchableOpacity>
          </View>

          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuItem}
              onPress={() => onMenuItemPress(item)}
            >
              <LinearGradient
                colors={['#7c3aed', '#6d28d9']}
                style={styles.menuIconGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name={item.icon as any} size={18} color="#fff" />
              </LinearGradient>
              <Text style={styles.menuItemText}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#64748b" />
            </TouchableOpacity>
          ))}
        </Animated.View>
      </Modal>

      {/* About Modal */}
      <Modal visible={aboutOpen} animationType="slide" presentationStyle="overFullScreen">
        <View style={styles.aboutContainer}>
          <View style={styles.aboutHeader}>
            <Text style={styles.aboutTitle}>Uni-Verse</Text>
            <TouchableOpacity onPress={() => setAboutOpen(false)}>
              <Ionicons name="close" size={26} color="#94a3b8" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.aboutBody} contentContainerStyle={{ paddingBottom: 40 }}>
            <Text style={styles.aboutSub}>Version: indev_01.001</Text>
            <Text style={styles.aboutSectionTitle}>Welcome to Uni-Verse !</Text>
            <Text style={styles.aboutText}>“One Universe, Endless Possibilities.” …</Text>
          </ScrollView>
        </View>
      </Modal>

      {/* Role Select Modal */}
      <Modal visible={roleSelectOpen} transparent animationType="fade">
        <View style={styles.loginOverlay}>
          <View style={styles.loginContainer}>
            <Text style={{ fontSize: 20, color: '#fff', marginBottom: 16 }}>Select Role</Text>
            <TouchableOpacity onPress={() => handleRoleSelect('student')} style={styles.roleBtn}>
              <Text style={{ color: '#fff', fontSize: 16 }}>Student</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleRoleSelect('teacher')} style={styles.roleBtn}>
              <Text style={{ color: '#fff', fontSize: 16 }}>Teacher</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setRoleSelectOpen(false)} style={{ marginTop: 12 }}>
              <Text style={{ color: '#94a3b8' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Login/Register Modal */}
      <Modal visible={loginOpen} transparent animationType="fade">
        <View style={styles.loginOverlay}>
          <View style={styles.loginContainer}>
            <Text style={{ fontSize: 20, color: '#fff', marginBottom: 16 }}>
              {role === 'student' ? 'Student Registration' : 'Teacher Registration'}
            </Text>
            <TextInput
              placeholder="Name"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={inputName}
              onChangeText={setInputName}
            />
            <TextInput
              placeholder="College ID"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              value={inputCollegeId}
              onChangeText={setInputCollegeId}
            />
            <TextInput
              placeholder="Password"
              placeholderTextColor="#94a3b8"
              style={styles.input}
              secureTextEntry
              value={inputPassword}
              onChangeText={setInputPassword}
            />
            <View style={{ backgroundColor: '#1e293b', borderRadius: 8, marginBottom: 12 }}>
              <Picker
                selectedValue={inputInstitution}
                style={{ color: '#fff' }}
                onValueChange={(val) => setInputInstitution(val as string)}
              >
                <Picker.Item label="Select Institution" value="" />
                {institutionsCoimbatore.map((inst) => (
                  <Picker.Item key={inst} label={inst} value={inst} />
                ))}
              </Picker>
            </View>

            <TouchableOpacity onPress={handleSubmitLogin}>
              <LinearGradient
                colors={['#7c3aed', '#2563eb']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradientBtn}
              >
                <Text style={{ color: '#fff', fontWeight: 'bold', padding: 12 }}>
                  Register / Login
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setLoginOpen(false)} style={{ marginTop: 12 }}>
              <Text style={{ color: '#94a3b8', textAlign: 'center' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20 },
  headerLeftRow: { flexDirection: 'row', alignItems: 'center' },
  hamburgerBtn: { width: 46, height: 46, borderRadius: 12, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' },
  hamburgerGradient: { width: 46, height: 46, justifyContent: 'center', alignItems: 'center' },
  greeting: { fontSize: 16, color: '#94a3b8' },
  userName: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  notificationBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1e293b', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  badge: { position: 'absolute', top: 0, right: 0, backgroundColor: '#ef4444', width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  statsCard: { marginHorizontal: 20, padding: 20, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  statLabel: { fontSize: 12, color: '#e0e7ff', marginTop: 4 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickActionCard: { width: '48%', backgroundColor: '#1e293b', borderRadius: 12, padding: 16, alignItems: 'center' },
  iconContainer: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  quickActionText: { fontSize: 14, color: '#fff', textAlign: 'center', fontWeight: '600' },
  focusCard: { backgroundColor: '#1e293b', borderRadius: 12, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 },
  focusContent: { flex: 1 },
  focusTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  focusSubtitle: { fontSize: 14, color: '#94a3b8' },
  exploreBtn: { marginHorizontal: 20, marginVertical: 20, borderRadius: 12, overflow: 'hidden' },
  gradientBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, borderRadius: 12 },
  exploreBtnText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(2,6,23,0.6)' },
  sideMenu: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 320, backgroundColor: '#071029', paddingTop: 48, paddingHorizontal: 16 },
  menuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  menuTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 },
  menuIconGradient: { width: 44, height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuItemText: { color: '#e2e8f0', fontSize: 16, flex: 1 },
  aboutContainer: { flex: 1, backgroundColor: '#071029', paddingTop: Platform.OS === 'ios' ? 60 : 36 },
  aboutHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 8 },
  aboutTitle: { fontSize: 28, color: '#fff', fontWeight: 'bold' },
  aboutBody: { padding: 20 },
  aboutSub: { color: '#94a3b8', marginBottom: 12 },
  aboutSectionTitle: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 6 },
  aboutText: { color: '#cbd5e1', fontSize: 15, lineHeight: 22 },
  loginOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  loginContainer: { backgroundColor: '#071029', padding: 20, borderRadius: 16, width: '85%' },
  input: { backgroundColor: '#1e293b', color: '#fff', padding: 12, borderRadius: 10, marginBottom: 12 },
  roleBtn: { backgroundColor: '#1e293b', padding: 12, borderRadius: 10, marginBottom: 12, alignItems: 'center' },
});
