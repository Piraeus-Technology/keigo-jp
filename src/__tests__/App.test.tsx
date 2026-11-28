import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import App from '../../App';

jest.mock('expo-iap', () => { throw new Error('No billing module in Jest'); });
jest.mock('expo-store-review', () => ({}));
jest.mock('react-native-gesture-handler', () => ({ GestureHandlerRootView: jest.requireActual('react-native').View }));
jest.mock('react-native-safe-area-context', () => {
  const insets = { top: 0, right: 0, bottom: 0, left: 0 };
  return {
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    SafeAreaInsetsContext: jest.requireActual('react').createContext(insets),
    useSafeAreaInsets: () => insets,
  };
});

test('opens More and renders its Tip Jar through the provider mounted by App', async () => {
  render(<App />);

  fireEvent.press(await screen.findByText('More'));

  expect(await screen.findByText('Tip Jar')).toBeVisible();
});
