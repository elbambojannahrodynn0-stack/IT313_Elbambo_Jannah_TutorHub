
import * as Notifications from 'expo-notifications';

import type {
  Day,
  TutorSession,
} from '@/types/tutoring';

const REMINDER_MINUTES_BEFORE = 15;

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

// Request notification permission.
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

// Calculate the next reminder date.
function getReminderDate(session: ReminderSession): Date {
  const now = new Date();

  const [hours, minutes] = session.start_time
    .split(':')
    .map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(
      'The tutoring session has an invalid start time.',
    );
  }

  const targetDay = DAY_INDEX[session.day];

  const daysUntilSession =
    (targetDay - now.getDay() + 7) % 7;

  const sessionDate = new Date(now);

  sessionDate.setDate(
    now.getDate() + daysUntilSession,
  );

  sessionDate.setHours(hours, minutes, 0, 0);

  const reminderDate = new Date(sessionDate);

  reminderDate.setMinutes(
    sessionDate.getMinutes() - REMINDER_MINUTES_BEFORE,
  );

  // If the reminder time has passed, use the next week.
  if (reminderDate.getTime() <= now.getTime()) {
    reminderDate.setDate(
      reminderDate.getDate() + 7,
    );
  }

  return reminderDate;
}

// Schedule a notification 15 minutes before the session.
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

  const reminderDate = getReminderDate(session);

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Tutoring: ${session.subject}`,
        body: `Your session starts in 15 minutes. Room: ${session.room}.`,
        sound: true,
        data: {
          subject: session.subject,
          room: session.room,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

  return notificationId;
}

// Get all currently scheduled notifications.
export async function getScheduledReminders(): Promise<
  Notifications.NotificationRequest[]
> {
  return await Notifications.getAllScheduledNotificationsAsync();
}

// Cancel a scheduled reminder.
export async function cancelSessionReminder(
  notificationId: string,
): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(
    notificationId,
  );
}
