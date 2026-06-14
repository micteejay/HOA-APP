import { useEffect, useRef } from 'react';
import type * as ExpoNotifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';

const isExpoGo = isRunningInExpoGo();

// Only require expo-notifications if not running in Expo Go
const Notifications: typeof ExpoNotifications | null = !isExpoGo ? require('expo-notifications') : null;

// Configure how notifications appear when app is foregrounded
if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'web' || isExpoGo || !Notifications) {
    return null;
  }

  if (!Device.isDevice) {
    console.warn('Push notifications only work on physical devices');
    return null;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('youtube-live', {
      name:       'YouTube Live Alerts',
      importance: Notifications.AndroidImportance?.MAX ?? 5,
      vibrationPattern: [0, 250, 250, 250],
      sound:      'default',
      lightColor: '#FF0000',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.warn('Push notification permission denied');
    return null;
  }

  // Get Expo push token — dynamically resolve project ID
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;

  if (!projectId) {
    console.warn('Project ID not found in expo config, please configure EAS');
  }

  try {
    const token = (await Notifications.getExpoPushTokenAsync({
      projectId,
    })).data;
    console.log('Expo Push Token:', token);
    return token;
  } catch (error) {
    console.error('Error fetching Expo Push Token:', error);
    return null;
  }
}

export function useNotificationHandlers(
  setNavTab: (tab: string) => void,
  onSelectVideo?: (videoId: string) => void
) {
  const notificationListener = useRef<ExpoNotifications.Subscription | null>(null);
  const notificationResponseListener = useRef<ExpoNotifications.Subscription | null>(null);

  useEffect(() => {
    if (isExpoGo || !Notifications) {
      return;
    }

    // Fired when notification arrives while app is OPEN
    notificationListener.current = Notifications.addNotificationReceivedListener(
      notification => {
        console.log('Notification received:', notification);
      }
    );

    // Fired when user TAPS the notification
    notificationResponseListener.current =
      Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data as { videoId?: string } | undefined;
        if (data?.videoId) {
          // Switch to sessions screen
          setNavTab('sessions');
          if (onSelectVideo) {
            onSelectVideo(data.videoId);
          }
        }
      });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (notificationResponseListener.current) {
        notificationResponseListener.current.remove();
      }
    };
  }, [setNavTab, onSelectVideo]);
}
