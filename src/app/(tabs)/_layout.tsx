import { Ionicons } from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';

import { degradado, sobreDegradado, sombraBotonMas, useColores } from '@/theme/colores';

export default function TabsLayout() {
  const c = useColores();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.primario,
        tabBarInactiveTintColor: c.textoSuave,
        tabBarStyle: { backgroundColor: c.superficie, borderTopColor: c.borde },
        headerStyle: { backgroundColor: c.superficie },
        headerTitleStyle: { color: c.texto, fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: 'Inicio',
          headerShown: false,
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="gastos"
        options={{
          title: 'Gastos',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={24} color={color} />
          ),
        }}
      />
      {/* Botón central "+": no es una pestaña, abre el formulario de nuevo gasto */}
      <Tabs.Screen
        name="agregar"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Registrar gasto',
          tabBarIcon: () => (
            <LinearGradient colors={degradado} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.botonMas}>
              <Ionicons name="add" size={30} color={sobreDegradado.texto} />
            </LinearGradient>
          ),
        }}
        listeners={{
          tabPress: (e) => {
            e.preventDefault();
            router.push('/nuevo-gasto');
          },
        }}
      />
      <Tabs.Screen
        name="presupuestos"
        options={{
          title: 'Presupuesto',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'pie-chart' : 'pie-chart-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="mas"
        options={{
          title: 'Más',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'grid' : 'grid-outline'} size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  botonMas: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
    boxShadow: sombraBotonMas,
  },
});
