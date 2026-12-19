
import * as Notifications from 'expo-notifications';

import type {
  Day,
  TutorSession,
} from '@/types/tutoring';

const REMINDER_DELAY_SECONDS = 5;

type ReminderSession = Pick<
  TutorSession,
  'subject' | 'day' | 'start_time' | 'room'
>;

const DAY_INDEX: Record<Day, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export async function requestNotificationPermission(): Promise<boolean> {
  const currentPermission =
    await Notifications.getPermissionsAsync();

  if (currentPermission.granted) {
    return true;
  }

  const requestedPermission =
    await Notifications.requestPermissionsAsync();

  return requestedPermission.granted;
}

export async function scheduleSessionReminder(
  session: ReminderSession,
): Promise<string> {
  const hasPermission =
    await requestNotificationPermission();

  if (!hasPermission) {
    throw new Error(
      'Notification permission was not granted. Please enable notifications in your device settings.',
    );
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Tutoring: ${session.subject}`,
        body: `Your tutoring session is coming up. Room: ${session.room}.`,
        sound: true,
        data: {
          subject: session.subject,
          room: session.room,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: REMINDER_DELAY_SECONDS,
        repeats: false,
      },
    });

  return notificationId;
}

export async function getScheduledReminders(): Promise<
  Notifications.NotificationRequest[]
> {
  return await Notifications.getAllScheduledNotificationsAsync();
}

export async function cancelSessionReminder(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId,
  );
}
