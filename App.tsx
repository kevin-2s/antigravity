import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider } from 'react-redux';
import { RealmProvider } from '@realm/react';
import { store } from './src/store';
import { realmConfig } from './src/database/Task';
import { DashboardScreen } from './src/screens/DashboardScreen';

const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <Provider store={store}>
      <RealmProvider {...realmConfig}>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </RealmProvider>
    </Provider>
  );
};

export default App;
