
export type AppTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  AppTabs: undefined;

  SessionDetails: {
    sessionId: number;
  };

  BookSession: {
    sessionId: number;
  };
};
