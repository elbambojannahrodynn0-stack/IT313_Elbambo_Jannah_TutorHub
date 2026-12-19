
import { supabase } from '@/services/supabase';

import type { Booking } from '@/types/tutoring';

type CreateBookingInput = {
  sessionId: number;
  studentId: string;
  topic: string;
};


export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      session:sessions (
        id,
        subject,
        tutor,
        category,
        day,
        start_time,
        end_time,
        room
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to retrieve bookings:', error);

    throw new Error(
      'Unable to load your bookings. Please try again.',
    );
  }

  return (data ?? []) as Booking[];
}


export async function createBooking(
  input: CreateBookingInput,
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: input.sessionId,
      student_id: input.studentId,
      topic: input.topic,
    })
    .select('*')
    .single();

  if (error) {
    console.error('Failed to create booking:', error);

    throw new Error(
      'Unable to book this session. Please try again.',
    );
  }

  if (!data) {
    throw new Error(
      'Booking was not returned by the server.',
    );
  }

  return data as Booking;
}


export async function cancelBooking(
  bookingId: number,
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    console.error('Failed to cancel booking:', error);

    throw new Error(
      'Unable to cancel this booking. Please try again.',
    );
  }
}


export async function checkInBooking(
  bookingId: number,
): Promise<void> {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      checked_in: true,
    })
    .eq('id', bookingId)
    .eq('checked_in', false)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('Failed to check in:', error);

    throw new Error(
      'Unable to check in. Please try again.',
    );
  }

  if (!data) {
    throw new Error(
      'Booking not found, already checked in, or you are not authorized to update it.',
    );
  }
}
