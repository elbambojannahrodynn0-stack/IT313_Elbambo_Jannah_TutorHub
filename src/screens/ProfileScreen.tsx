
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
} from 'react-native';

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

      // Check cancellation before processing the image.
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

      // Check the existing camera permission first.
      let permission =
        await ImagePicker.getCameraPermissionsAsync();

      // Request permission only after the user taps Take Photo.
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

      // Check cancellation before processing the image.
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
      <View style={styles.content}>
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

        <Text style={styles.title}>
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
          >
            {pickingPhoto ? (
              <ActivityIndicator color="#191653" />
            ) : (
              <Text style={styles.photoButtonText}>
                Choose Photo
              </Text>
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
          >
            {takingPhoto ? (
              <ActivityIndicator color="#191653" />
            ) : (
              <Text style={styles.photoButtonText}>
                Take Photo
              </Text>
            )}
          </Pressable>
        </View>

        {photoUri && (
          <Pressable
            style={styles.removeButton}
            onPress={removePhoto}
          >
            <Text style={styles.removeButtonText}>
              Remove Photo
            </Text>
          </Pressable>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.buttonPressed,
            loggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.logoutButtonText}>
              Log Out
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F5FA',
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#191653',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
    overflow: 'hidden',
  },

  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 55,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: 'bold',
  },

  title: {
    color: '#191653',
    fontSize: 22,
    fontWeight: 'bold',
  },

  email: {
    color: '#64748B',
    fontSize: 14,
    marginTop: 10,
  },

  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#16A34A',
    marginRight: 7,
  },

  statusText: {
    color: '#16A34A',
    fontSize: 13,
    fontWeight: '600',
  },

  photoActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginTop: 28,
  },

  photoButton: {
    flex: 1,
    backgroundColor: '#E0E7FF',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  photoButtonText: {
    color: '#191653',
    fontSize: 13,
    fontWeight: 'bold',
  },

  removeButton: {
    marginTop: 14,
    padding: 8,
  },

  removeButtonText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
  },

  logoutButton: {
    backgroundColor: '#DC2626',
    width: '100%',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 35,
  },

  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  disabledButton: {
    opacity: 0.6,
  },
});
