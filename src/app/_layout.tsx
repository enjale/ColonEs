import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SesionProvider } from '@/context/sesion';
import { cargarApariencia } from '@/theme/apariencia';
import { useColores, useEsOscuro } from '@/theme/colores';

export default function RootLayout() {
  const c = useColores();
  const esOscuro = useEsOscuro();

  // Aplica el tema guardado en Configuración al abrir la app
  useEffect(() => {
    cargarApariencia();
  }, []);

  return (
    <SesionProvider>
      <StatusBar style={esOscuro ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.superficie },
          headerTintColor: c.primario,
          headerTitleStyle: { color: c.texto, fontWeight: '700' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.fondo },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="registro" options={{ title: 'Crear cuenta' }} />
        <Stack.Screen name="recuperar" options={{ title: 'Recuperar contraseña' }} />
        <Stack.Screen name="bienvenida/salario" options={{ title: 'Paso 1 de 3' }} />
        <Stack.Screen name="bienvenida/descuentos" options={{ title: 'Paso 2 de 3' }} />
        <Stack.Screen name="bienvenida/ahorro" options={{ title: 'Paso 3 de 3' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="nuevo-gasto" options={{ title: 'Nuevo gasto', presentation: 'modal' }} />
        <Stack.Screen name="nuevo-ingreso" options={{ title: 'Nuevo ingreso extra', presentation: 'modal' }} />
        <Stack.Screen name="perfil" options={{ title: 'Perfil financiero' }} />
        <Stack.Screen name="ingresos" options={{ title: 'Ingresos' }} />
        <Stack.Screen name="recurrentes" options={{ title: 'Gastos recurrentes' }} />
        <Stack.Screen name="calendario" options={{ title: 'Calendario de pagos' }} />
        <Stack.Screen name="ahorro" options={{ title: 'Ahorro automático' }} />
        <Stack.Screen name="historial" options={{ title: 'Historial' }} />
        <Stack.Screen name="reporte" options={{ title: 'Reporte de cierre' }} />
        <Stack.Screen name="exportar" options={{ title: 'Exportar a Excel' }} />
        <Stack.Screen name="configuracion" options={{ title: 'Configuración' }} />
      </Stack>
    </SesionProvider>
  );
}
