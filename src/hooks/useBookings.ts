
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getBookings,
  createBooking,
  cancelBooking,
  checkInBooking,
} from '@/services/bookingsApi';

import type { Booking } from '@/types/tutoring';

type CreateBookingInput = {
  sessionId: number;
  studentId: string;
  topic: string;
};

export function useBookings() {
  const queryClient = useQueryClient();

  const bookingsQuery = useQuery<Booking[]>({
    queryKey: ['bookings'],
    queryFn: getBookings,
    staleTime: 5 * 60 * 1000,
  });

  const createBookingMutation = useMutation({
    mutationFn: (input: CreateBookingInput) =>
      createBooking(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: (bookingId: number) =>
      cancelBooking(bookingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: (bookingId: number) =>
      checkInBooking(bookingId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });

  return {
    bookings: bookingsQuery.data ?? [],
    loading: bookingsQuery.isLoading,
    error: bookingsQuery.error?.message ?? null,
    isError: bookingsQuery.isError,
    refetch: bookingsQuery.refetch,

    createBooking: createBookingMutation.mutateAsync,
    isCreating: createBookingMutation.isPending,

    cancelBooking: cancelBookingMutation.mutateAsync,
    isCancelling: cancelBookingMutation.isPending,

    checkIn: checkInMutation.mutateAsync,
    isCheckingIn: checkInMutation.isPending,
  };
}
