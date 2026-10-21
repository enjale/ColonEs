import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espacio, useColores } from '@/theme/colores';

type Props = {
  children: ReactNode;
  // Pie fijo (ej. botón Guardar) que queda sobre el contenido desplazable
  pie?: ReactNode;
  // true en pantallas sin encabezado de navegación (login, bienvenida)
  conAreaSuperior?: boolean;
  estiloContenido?: ViewStyle;
};

export function Pantalla({ children, pie, conAreaSuperior, estiloContenido }: Props) {
  const c = useColores();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.raiz, { backgroundColor: c.fondo }]}>
      <ScrollView
        contentContainerStyle={[
          styles.contenido,
          conAreaSuperior && { paddingTop: insets.top + espacio.xl },
          estiloContenido,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {pie && (
        <View
          style={[
            styles.pie,
            { backgroundColor: c.superficie, borderTopColor: c.borde, paddingBottom: insets.bottom + espacio.md },
          ]}
        >
          {pie}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1 },
  contenido: { padding: espacio.lg, gap: espacio.lg, paddingBottom: espacio.xl * 2 },
  pie: { paddingHorizontal: espacio.lg, paddingTop: espacio.md, borderTopWidth: StyleSheet.hairlineWidth },
});
