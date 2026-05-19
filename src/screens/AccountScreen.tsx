import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  Image,
  Modal,
  Switch
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../config/axios';
import { RootState } from '../store';
import { logout } from '../store/slices/authSlice';
import { toggleLanguage } from '../store/slices/languageSlice';
import { useTranslation } from '../hooks/useTranslation';
import PremiumGradient from '../components/PremiumGradient';
import SVGIcon from '../components/SVGIcon';
import useThemeColors from '../hooks/useThemeColors';
import { Colors } from '../theme/colors';

// High-fidelity preset avatar options in Base64 (simplifies mobile photo upload without permissions crashes)
const AVATAR_PRESETS = [
  'data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="%238b5cf6"/><text x="50" y="65" font-size="40" font-family="sans-serif" font-weight="bold" fill="white" text-anchor="middle">A</text></svg>',
  'data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="%23ec4899"/><text x="50" y="65" font-size="40" font-family="sans-serif" font-weight="bold" fill="white" text-anchor="middle">B</text></svg>',
  'data:image/svg+xml;utf8,<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="%2310b981"/><text x="50" y="65" font-size="40" font-family="sans-serif" font-weight="bold" fill="white" text-anchor="middle">C</text></svg>'
];

// Fallback high-fidelity placeholder image
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

export const AccountScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const { colors, isDark, toggleTheme } = useThemeColors();
  const { t, locale } = useTranslation();
  
  const { user, token } = useSelector((state: RootState) => state.auth);
  
  // Local states
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(user?.profile_image || null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Notifications states
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isNotifLoading, setIsNotifLoading] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<any | null>(null);

  // Load notifications from server
  const fetchNotifications = async () => {
    if (!token) return;
    setIsNotifLoading(true);
    try {
      const response = await api.get('/notifications');
      if (response.data.status === 'success') {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.log('Error fetching notifications:', error);
    } finally {
      setIsNotifLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [token]);

  // Click handler to mark a notification read and show dynamic detail modal overlay
  const handleNotifClick = async (notif: any) => {
    setSelectedNotif(notif);
    
    // If not read, call read endpoint to mark it on server
    if (!notif.is_read) {
      try {
        const response = await api.post(`/notifications/${notif.id}/read`);
        if (response.data.status === 'success') {
          // Update local notifications list
          setNotifications(prev => 
            prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n)
          );
        }
      } catch (err) {
        console.log('Error marking notification as read:', err);
      }
    }
  };

  // Mock avatar photo upload helper (simulates photo capture and generates base64)
  const handleMockImageUpload = () => {
    Alert.alert(
      'Profile Photo Upload',
      'Select a media source to upload your premium avatar profile image.',
      [
        {
          text: 'Camera Capture Simulator',
          onPress: () => {
            // High fidelity camera selection simulator
            const cameraMockBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
            setProfileImage(cameraMockBase64);
            Alert.alert('Simulated Upload Complete!', 'Camera captured avatar picture mapped to profile state successfully.');
          }
        },
        {
          text: 'Gallery Upload Simulator',
          onPress: () => {
            // Preset avatar image simulation
            const randomAvatar = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80';
            setProfileImage(randomAvatar);
            Alert.alert('Simulated Upload Complete!', 'Gallery avatar picture mapped to profile state successfully.');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  // Profile Save handler
  const handleSaveProfile = async () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert('Required Fields', 'Please complete your Name and Email address.');
      return;
    }

    if (password && password !== passwordConfirm) {
      Alert.alert('Password Mismatch', 'Password confirmation does not match.');
      return;
    }

    setIsLoading(true);
    try {
      const payload: any = {
        name: name.trim(),
        email: email.trim(),
      };

      if (password) {
        payload.password = password;
        payload.password_confirmation = passwordConfirm;
      }

      // Check if user uploaded a mock base64 profile image or custom image URL
      if (profileImage && (profileImage.startsWith('data:') || profileImage.startsWith('http'))) {
        payload.profile_image = profileImage;
      }

      const response = await api.post('/profile/update', payload);

      if (response.data.status === 'success') {
        const updatedUser = response.data.data.user;
        
        // Update user state locally inside Redux (would sync with custom profile reload)
        Alert.alert('Profile Updated!', 'Your user profile details have been saved successfully.');
        setIsEditing(false);
        setPassword('');
        setPasswordConfirm('');
        
        // Refresh local details
        if (updatedUser.profile_image) {
          setProfileImage(updatedUser.profile_image);
        }
      }
    } catch (err: any) {
      Alert.alert('Update Error', err.response?.data?.message || 'Failed to update profile information.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to end your shopping session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          dispatch(logout());
        }
      }
    ]);
  };

  const dynamicStyles = getStyles(colors, isDark);

  return (
    <PremiumGradient style={dynamicStyles.container}>
      <ScrollView contentContainerStyle={dynamicStyles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header Title */}
        <View style={dynamicStyles.screenHeader}>
          <Text style={dynamicStyles.headerTitle}>User Account Desk</Text>
          <Text style={dynamicStyles.headerDesc}>Manage your profile, system themes, and dynamic notifications</Text>
        </View>

        {/* Profile Details & Image Panel */}
        <View style={dynamicStyles.card}>
          <View style={dynamicStyles.profileHeaderRow}>
            <TouchableOpacity onPress={isEditing ? handleMockImageUpload : undefined} activeOpacity={isEditing ? 0.7 : 1}>
              <View style={dynamicStyles.avatarWrapper}>
                <Image
                  source={{ uri: profileImage || DEFAULT_AVATAR }}
                  style={dynamicStyles.avatarImg}
                />
                {isEditing && (
                  <View style={dynamicStyles.avatarEditBadge}>
                    <SVGIcon name="bolt" size={12} color="#ffffff" />
                  </View>
                )}
              </View>
            </TouchableOpacity>

            <View style={dynamicStyles.profileIntro}>
              <Text style={dynamicStyles.profileName}>{name || 'Premium Guest'}</Text>
              <Text style={dynamicStyles.profileEmail}>{email || 'guest@nexcommerce.com'}</Text>
              
              {/* Spatie Roles & Permissions Badge */}
              <View style={dynamicStyles.roleRow}>
                <View style={dynamicStyles.roleBadge}>
                  <Text style={dynamicStyles.roleText}>
                    {user?.roles && user.roles.length > 0 ? user.roles[0].toUpperCase() : 'CUSTOMER'}
                  </Text>
                </View>
                {user?.permissions && user.permissions.length > 0 && (
                  <View style={dynamicStyles.permissionBadge}>
                    <Text style={dynamicStyles.permissionText}>SECURE GATE ACTIVE</Text>
                  </View>
                )}
              </View>
            </View>

            <TouchableOpacity 
              style={dynamicStyles.editToggleBtn} 
              onPress={() => setIsEditing(!isEditing)}
            >
              <SVGIcon name="bolt" size={16} color={isEditing ? Colors.accent : colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* User Specific Spatie Permissions Detail (For Admin Access Visibility) */}
          {user?.permissions && user.permissions.length > 0 && (
            <View style={dynamicStyles.permissionsListCard}>
              <Text style={dynamicStyles.permListTitle}>🔒 Dynamic Spatie Permissions</Text>
              <View style={dynamicStyles.permTagsRow}>
                {user.permissions.map((perm: string, idx: number) => (
                  <View key={idx} style={dynamicStyles.permTag}>
                    <Text style={dynamicStyles.permTagText}>{perm}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Form details when editing */}
          {isEditing ? (
            <View style={dynamicStyles.editForm}>
              <View style={dynamicStyles.divider} />
              
              <View style={dynamicStyles.inputGroup}>
                <Text style={dynamicStyles.label}>Display Full Name</Text>
                <TextInput
                  style={dynamicStyles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter full name"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={dynamicStyles.inputGroup}>
                <Text style={dynamicStyles.label}>Registered Email Address</Text>
                <TextInput
                  style={dynamicStyles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email address"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={dynamicStyles.inputGroup}>
                <Text style={dynamicStyles.label}>Update Security Key (Optional)</Text>
                <TextInput
                  style={dynamicStyles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter new password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                />
              </View>

              <View style={dynamicStyles.inputGroup}>
                <Text style={dynamicStyles.label}>Confirm Security Key</Text>
                <TextInput
                  style={dynamicStyles.input}
                  value={passwordConfirm}
                  onChangeText={setPasswordConfirm}
                  placeholder="Confirm new password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity 
                style={dynamicStyles.saveBtn} 
                onPress={handleSaveProfile}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={dynamicStyles.saveBtnText}>Save Account Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        {/* Global Dynamic Theme Switcher Card */}
        <View style={dynamicStyles.card}>
          <View style={dynamicStyles.themeRow}>
            <View>
              <Text style={dynamicStyles.themeLabel}>🎨 {t('dark_mode')}</Text>
              <Text style={dynamicStyles.themeDesc}>
                {isDark ? '☾ Amethyst Dark Mode Active' : '☀ Vibrant Slate Light Mode Active'}
              </Text>
            </View>
            <View style={dynamicStyles.switchWrapper}>
              <Text style={[dynamicStyles.switchText, { marginRight: 8 }]}>☀</Text>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#cbd5e1', true: '#6d28d9' }}
                thumbColor={isDark ? '#c084fc' : '#ffffff'}
              />
              <Text style={[dynamicStyles.switchText, { marginLeft: 8 }]}>☾</Text>
            </View>
          </View>

          <View style={dynamicStyles.notifDivider} />
          
          <View style={dynamicStyles.themeRow}>
            <View>
              <Text style={dynamicStyles.themeLabel}>🌐 {t('language')}</Text>
              <Text style={dynamicStyles.themeDesc}>
                {locale === 'en' ? 'English Active' : 'বাংলা সক্রিয়'}
              </Text>
            </View>
            <View style={dynamicStyles.switchWrapper}>
              <Text style={[dynamicStyles.switchText, { marginRight: 8, fontSize: 14 }]}>EN</Text>
              <Switch
                value={locale === 'bn'}
                onValueChange={() => dispatch(toggleLanguage())}
                trackColor={{ false: '#cbd5e1', true: '#6d28d9' }}
                thumbColor={locale === 'bn' ? '#c084fc' : '#ffffff'}
              />
              <Text style={[dynamicStyles.switchText, { marginLeft: 8, fontSize: 14 }]}>BN</Text>
            </View>
          </View>
        </View>

        {/* Dynamic Notifications List */}
        <View style={dynamicStyles.card}>
          <View style={dynamicStyles.notifHeaderRow}>
            <View>
              <Text style={dynamicStyles.themeLabel}>🔔 Live Notifications Feed</Text>
              <Text style={dynamicStyles.themeDesc}>Real-time system transaction logs</Text>
            </View>
            <TouchableOpacity onPress={fetchNotifications} disabled={isNotifLoading}>
              {isNotifLoading ? (
                <ActivityIndicator size="small" color={colors.accent} />
              ) : (
                <SVGIcon name="clock" size={16} color={colors.accent} />
              )}
            </TouchableOpacity>
          </View>

          <View style={dynamicStyles.notifDivider} />

          {notifications.length === 0 ? (
            <View style={dynamicStyles.emptyNotifView}>
              <Text style={dynamicStyles.emptyNotifText}>No notifications registered in your feed.</Text>
            </View>
          ) : (
            notifications.map((notif) => (
              <TouchableOpacity 
                key={notif.id} 
                style={[
                  dynamicStyles.notifRow,
                  !notif.is_read && dynamicStyles.notifUnreadRow
                ]}
                onPress={() => handleNotifClick(notif)}
              >
                <View style={dynamicStyles.notifIndicatorRow}>
                  {!notif.is_read && <View style={dynamicStyles.unreadDot} />}
                  <View style={dynamicStyles.notifTextWrap}>
                    <Text 
                      style={[
                        dynamicStyles.notifTitle,
                        !notif.is_read && dynamicStyles.notifUnreadTitle
                      ]}
                      numberOfLines={1}
                    >
                      {notif.title}
                    </Text>
                    <Text style={dynamicStyles.notifDate}>
                      {new Date(notif.created_at).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  </View>
                </View>
                <SVGIcon name="chevron-right" size={14} color={colors.textMuted} />
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Session Log out Button */}
        <TouchableOpacity style={dynamicStyles.logoutBtn} onPress={handleLogout}>
          <Text style={dynamicStyles.logoutText}>End Session (Log Out)</Text>
        </TouchableOpacity>

      </ScrollView>

      {/* High-Fidelity Notification Detail Modal Overlay */}
      {selectedNotif && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={selectedNotif !== null}
          onRequestClose={() => setSelectedNotif(null)}
        >
          <View style={dynamicStyles.modalBackdrop}>
            <View style={dynamicStyles.modalCard}>
              <View style={dynamicStyles.modalHeader}>
                <Text style={dynamicStyles.modalHeaderTitle}>Notification details</Text>
                <TouchableOpacity onPress={() => setSelectedNotif(null)}>
                  <SVGIcon name="chevron-left" size={20} color={colors.textPrimary} />
                </TouchableOpacity>
              </View>

              <View style={dynamicStyles.modalBody}>
                <Text style={dynamicStyles.modalNotifTitle}>{selectedNotif.title}</Text>
                
                <Text style={dynamicStyles.modalNotifDate}>
                  Registered: {new Date(selectedNotif.created_at).toLocaleString()}
                </Text>

                <View style={dynamicStyles.modalMessageCard}>
                  <Text style={dynamicStyles.modalNotifMessage}>{selectedNotif.message}</Text>
                </View>
                
                <Text style={dynamicStyles.modalFooter}>
                  This system alert has been dynamically logged via our secure Sanctum transaction pipeline.
                </Text>
              </View>

              <TouchableOpacity 
                style={dynamicStyles.modalCloseBtn} 
                onPress={() => setSelectedNotif(null)}
              >
                <Text style={dynamicStyles.modalCloseBtnText}>Acknowledge Alert</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

    </PremiumGradient>
  );
};

// Colors Dynamic Theme styles creator
const getStyles = (colors: any, isDark: boolean) => {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingVertical: 30,
    },
    screenHeader: {
      marginBottom: 24,
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '900',
      color: colors.textPrimary,
      letterSpacing: 0.5,
    },
    headerDesc: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 4,
      paddingHorizontal: 20,
      lineHeight: 18,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.2 : 0.05,
      shadowRadius: 10,
      elevation: 4,
    },
    profileHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      position: 'relative',
    },
    avatarWrapper: {
      width: 72,
      height: 72,
      borderRadius: 36,
      borderWidth: 2,
      borderColor: Colors.accent,
      position: 'relative',
    },
    avatarImg: {
      width: '100%',
      height: '100%',
      borderRadius: 34,
    },
    avatarEditBadge: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      backgroundColor: Colors.accent,
      width: 22,
      height: 22,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.card,
    },
    profileIntro: {
      flex: 1,
      marginLeft: 16,
      justifyContent: 'center',
    },
    profileName: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '900',
    },
    profileEmail: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },
    roleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 6,
      gap: 6,
    },
    roleBadge: {
      backgroundColor: Colors.primaryDark,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: 'rgba(168, 85, 247, 0.25)',
    },
    roleText: {
      color: '#ffffff',
      fontSize: 9,
      fontWeight: '800',
    },
    permissionBadge: {
      backgroundColor: colors.accentGlow,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: colors.accent,
    },
    permissionText: {
      color: Colors.accent,
      fontSize: 9,
      fontWeight: '800',
    },
    editToggleBtn: {
      position: 'absolute',
      top: 0,
      right: 0,
      backgroundColor: colors.inputBg,
      width: 32,
      height: 32,
      borderRadius: 16,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    permissionsListCard: {
      marginTop: 18,
      backgroundColor: colors.inputBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 12,
    },
    permListTitle: {
      color: colors.textPrimary,
      fontSize: 11,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 8,
    },
    permTagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    permTag: {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    permTagText: {
      color: colors.textSecondary,
      fontSize: 10,
      fontWeight: '600',
    },
    editForm: {
      marginTop: 16,
    },
    divider: {
      height: 1,
      backgroundColor: colors.cardBorder,
      marginBottom: 16,
    },
    inputGroup: {
      marginBottom: 14,
    },
    label: {
      fontSize: 10,
      fontWeight: '800',
      color: colors.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginBottom: 6,
    },
    input: {
      backgroundColor: colors.inputBg,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      height: 46,
      color: colors.textPrimary,
      fontSize: 13,
      fontWeight: '600',
      paddingHorizontal: 14,
    },
    saveBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      height: 46,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 2,
      marginTop: 10,
    },
    saveBtnText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '700',
    },
    themeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    themeLabel: {
      fontSize: 14,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    themeDesc: {
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    switchWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    switchText: {
      fontSize: 16,
      color: colors.textPrimary,
    },
    notifHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    notifDivider: {
      height: 1,
      backgroundColor: colors.divider,
      marginTop: 14,
      marginBottom: 8,
    },
    emptyNotifView: {
      paddingVertical: 20,
      alignItems: 'center',
    },
    emptyNotifText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },
    notifRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },
    notifUnreadRow: {
      backgroundColor: colors.accentGlow,
      borderRadius: 10,
      paddingHorizontal: 8,
      marginVertical: 2,
    },
    notifIndicatorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: Colors.accent,
      marginRight: 10,
    },
    notifTextWrap: {
      flex: 1,
    },
    notifTitle: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    notifUnreadTitle: {
      color: colors.textPrimary,
      fontWeight: '800',
    },
    notifDate: {
      color: colors.textMuted,
      fontSize: 10,
      marginTop: 3,
    },
    logoutBtn: {
      backgroundColor: 'rgba(239, 68, 68, 0.08)',
      borderWidth: 1,
      borderColor: 'rgba(239, 68, 68, 0.25)',
      borderRadius: 16,
      height: 50,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 10,
      marginBottom: 30,
    },
    logoutText: {
      color: '#ef4444',
      fontSize: 14,
      fontWeight: '700',
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
      justifyContent: 'center',
      padding: 24,
    },
    modalCard: {
      backgroundColor: colors.card,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 10,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 16,
    },
    modalHeaderTitle: {
      fontSize: 12,
      fontWeight: '900',
      color: Colors.accent,
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    modalBody: {
      marginBottom: 20,
    },
    modalNotifTitle: {
      fontSize: 18,
      fontWeight: '900',
      color: colors.textPrimary,
      lineHeight: 24,
    },
    modalNotifDate: {
      fontSize: 11,
      color: colors.textMuted,
      marginTop: 6,
      marginBottom: 16,
    },
    modalMessageCard: {
      backgroundColor: colors.inputBg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 16,
      marginBottom: 16,
    },
    modalNotifMessage: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    modalFooter: {
      fontSize: 10,
      color: colors.textMuted,
      textAlign: 'center',
      lineHeight: 14,
    },
    modalCloseBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      height: 48,
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalCloseBtnText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '700',
    },
  });
};

export default AccountScreen;
