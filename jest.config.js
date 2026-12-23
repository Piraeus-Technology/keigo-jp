module.exports = {
  projects: [
    {
      displayName: 'logic',
      preset: 'ts-jest',
      testEnvironment: 'node',
      roots: ['<rootDir>/src'],
      testMatch: ['**/__tests__/**/*.test.ts'],
    },
    {
      displayName: 'ui',
      preset: 'jest-expo',
      resolver: 'react-native-reanimated/jest/resolver',
      roots: ['<rootDir>/src'],
      testMatch: ['**/__tests__/**/*.test.tsx'],
      setupFiles: ['react-native-gesture-handler/jestSetup.js', '<rootDir>/jest.setup.ui.js'],
      setupFilesAfterEnv: ['<rootDir>/jest.setup.reanimated.js'],
    },
  ],
};
