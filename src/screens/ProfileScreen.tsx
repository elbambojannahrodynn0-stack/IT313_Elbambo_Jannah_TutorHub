
import React, { useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as ImagePicker from 'expo-image-picker';

import { useAuth } from '@/context/AuthContext';

import { useProfileStore } from '@/store/useProfileStore';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  const photoUri = useProfileStore(
    (state) => state.photoUri,
  );

  const setPhotoUri = useProfileStore(
    (state) => state.setPhotoUri,
  );

  const [loggingOut, setLoggingOut] = useState(false);
  const [pickingPhoto, setPickingPhoto] = useState(false);
  const [takingPhoto, setTakingPhoto] = useState(false);

  const email = user?.email ?? 'No email available';

  const initial =
    email !== 'No email available'
      ? email.charAt(0).toUpperCase()
      : 'S';

  // Select a photo from the device library.
  async function choosePhoto() {
    try {
      setPickingPhoto(true);

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (result.canceled) {
        return;
      }

      const selectedPhoto = result.assets[0];

      if (!selectedPhoto?.uri) {
        Alert.alert(
          'Photo Unavailable',
          'The selected photo could not be accessed.',
        );
        return;
      }

      setPhotoUri(selectedPhoto.uri);
    } catch {
      Alert.alert(
        'Photo Selection Failed',
        'Unable to select your photo. Please try again.',
      );
    } finally {
      setPickingPhoto(false);
    }
  }

  // Take a photo using the device camera.
  async function takePhoto() {
    try {
      setTakingPhoto(true);

      let permission =
        await ImagePicker.getCameraPermissionsAsync();

      if (!permission.granted) {
        permission =
          await ImagePicker.requestCameraPermissionsAsync();
      }

      if (!permission.granted) {
        if (!permission.canAskAgain) {
          Alert.alert(
            'Camera Permission Blocked',
            'Camera access is blocked. Open your device settings to allow camera permission.',
            [
              {
                text: 'Cancel',
                style: 'cancel',
              },
              {
                text: 'Open Settings',
                onPress: () => {
                  void Linking.openSettings();
                },
              },
            ],
          );
        } else {
          Alert.alert(
            'Camera Permission Denied',
            'TutorHub needs camera permission to take your profile photo.',
          );
        }

        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (result.canceled) {
        return;
      }

      const capturedPhoto = result.assets[0];

      if (!capturedPhoto?.uri) {
        Alert.alert(
          'Photo Unavailable',
          'The captured photo could not be accessed.',
        );
        return;
      }

      setPhotoUri(capturedPhoto.uri);
    } catch {
      Alert.alert(
        'Camera Error',
        'Unable to take a photo. Please try again.',
      );
    } finally {
      setTakingPhoto(false);
    }
  }

  // Remove the currently selected profile photo.
  function removePhoto() {
    Alert.alert(
      'Remove Profile Photo',
      'Are you sure you want to remove your profile photo?',
      [
        {
          text: 'Keep Photo',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setPhotoUri(null),
        },
      ],
    );
  }

  // Log out the current user.
  async function handleLogout() {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of TutorHub?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoggingOut(true);
              await signOut();
            } catch (error) {
              const message =
                error instanceof Error
                  ? error.message
                  : 'Unable to log out. Please try again.';

              Alert.alert('Logout Failed', message);
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ],
    );
  }

  const photoBusy = pickingPhoto || takingPhoto;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Heading */}
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="account-circle-outline"
              size={27}
              color="#6554D9"
            />
          </View>

          <Text style={styles.headerTitle}>
            My Profile
          </Text>

          <Text style={styles.headerSubtitle}>
            Manage your account and profile information.
          </Text>
        </View>

        {/* Profile Information */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.profileImage}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {initial}
                </Text>
              )}
            </View>

            <View style={styles.cameraBadge}>
              <MaterialCommunityIcons
                name="camera"
                size={16}
                color="#FFFFFF"
              />
            </View>
          </View>

          <Text style={styles.profileTitle}>
            Student Profile
          </Text>

          <Text style={styles.email}>
            {email}
          </Text>

          <View style={styles.statusContainer}>
            <View style={styles.statusDot} />

            <Text style={styles.statusText}>
              Account Active
            </Text>
          </View>
        </View>

        {/* Profile Photo Actions */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <MaterialCommunityIcons
              name="image-edit-outline"
              size={21}
              color="#6554D9"
            />

            <Text style={styles.sectionTitle}>
              Profile Photo
            </Text>
          </View>

          <Text style={styles.sectionDescription}>
            Choose an existing photo or take a new picture.
          </Text>

          <View style={styles.photoActions}>
            <Pressable
              style={({ pressed }) => [
                styles.photoButton,
                pressed && styles.buttonPressed,
                photoBusy && styles.disabledButton,
              ]}
              onPress={() => {
                void choosePhoto();
              }}
              disabled={photoBusy}
              accessibilityRole="button"
            >
              {pickingPhoto ? (
                <ActivityIndicator color="#6554D9" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="image-outline"
                    size={20}
                    color="#6554D9"
                  />

                  <Text style={styles.photoButtonText}>
                    Gallery
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.photoButton,
                pressed && styles.buttonPressed,
                photoBusy && styles.disabledButton,
              ]}
              onPress={() => {
                void takePhoto();
              }}
              disabled={photoBusy}
              accessibilityRole="button"
            >
              {takingPhoto ? (
                <ActivityIndicator color="#6554D9" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="camera-outline"
                    size={20}
                    color="#6554D9"
                  />

                  <Text style={styles.photoButtonText}>
                    Camera
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {photoUri && (
            <Pressable
              style={({ pressed }) => [
                styles.removeButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={removePhoto}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons
                name="delete-outline"
                size={18}
                color="#B45353"
              />

              <Text style={styles.removeButtonText}>
                Remove Profile Photo
              </Text>
            </Pressable>
          )}
        </View>

        {/* Account Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeading}>
            <MaterialCommunityIcons
              name="account-details-outline"
              size={21}
              color="#6554D9"
            />

            <Text style={styles.sectionTitle}>
              Account Information
            </Text>
          </View>

          <View style={styles.accountRow}>
            <View style={styles.accountIcon}>
              <MaterialCommunityIcons
                name="email-outline"
                size={19}
                color="#6554D9"
              />
            </View>

            <View style={styles.accountTextContainer}>
              <Text style={styles.accountLabel}>
                Email Address
              </Text>

              <Text style={styles.accountValue}>
                {email}
              </Text>
            </View>
          </View>

          <View style={styles.accountRow}>
            <View style={styles.accountIcon}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={19}
                color="#24734D"
              />
            </View>

            <View style={styles.accountTextContainer}>
              <Text style={styles.accountLabel}>
                Account Status
              </Text>

              <Text style={styles.activeAccountText}>
                Active
              </Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.buttonPressed,
            loggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
          accessibilityRole="button"
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons
                name="logout"
                size={20}
                color="#FFFFFF"
              />

              <Text style={styles.logoutButtonText}>
                Log Out
              </Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footer}>
          TutorHub · Learn together. Grow together.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8FF',
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 22,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#EFEDFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  headerTitle: {
    color: '#29216F',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    color: '#8985A5',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 18,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#EAE7F5',
    alignItems: 'center',
    padding: 22,
    marginBottom: 17,
  },

  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },

  avatar: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: '#30268D',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#EFEDFF',
  },

  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 54,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '800',
  },

  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7867E8',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },

  profileTitle: {
    color: '#29216F',
    fontSize: 20,
    fontWeight: '800',
  },

  email: {
    color: '#8985A5',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5ED',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 18,
    marginTop: 15,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#24734D',
  },

  statusText: {
    color: '#24734D',
    fontSize: 11,
    fontWeight: '700',
  },

  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#EAE7F5',
    padding: 16,
    marginBottom: 16,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 8,
  },

  sectionTitle: {
    color: '#29216F',
    fontSize: 15,
    fontWeight: '800',
  },

  sectionDescription: {
    color: '#8985A5',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 16,
  },

  photoActions: {
    flexDirection: 'row',
    gap: 10,
  },

  photoButton: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#EFEDFF',
    borderRadius: 12,
    paddingVertical: 12,
  },

  photoButtonText: {
    color: '#5143B6',
    fontSize: 12,
    fontWeight: '700',
  },

  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#FFF0F0',
    borderRadius: 11,
    paddingVertical: 11,
    marginTop: 12,
  },

  removeButtonText: {
    color: '#B45353',
    fontSize: 12,
    fontWeight: '700',
  },

  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 13,
  },

  accountIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFEDFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  accountTextContainer: {
    flex: 1,
  },

  accountLabel: {
    color: '#8985A5',
    fontSize: 11,
    marginBottom: 4,
  },

  accountValue: {
    color: '#29216F',
    fontSize: 13,
    fontWeight: '600',
  },

  activeAccountText: {
    color: '#24734D',
    fontSize: 13,
    fontWeight: '700',
  },

  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#B94B55',
    width: '100%',
    minHeight: 52,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 5,
  },

  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  buttonPressed: {
    opacity: 0.75,
  },

  disabledButton: {
    opacity: 0.6,
  },

  footer: {
    color: '#A09DB9',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 22,
    letterSpacing: 0.2,
  },
});
