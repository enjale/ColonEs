import { router } from 'expo-router';
import { Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo } from '@/components/ui';
import { useColores } from '@/theme/colores';

export default function NuevoIngreso() {
  const c = useColores();

  return (
    <Pantalla pie={<Boton titulo="Guardar ingreso" variante="exito" onPress={() => router.back()} />}>
      <Campo etiqueta="Monto" prefijo="$" placeholder="0.00" tipo="numero" />
      <Campo etiqueta="Nombre" placeholder="Ej. Comisión, aguinaldo, bono" />
      <Campo etiqueta="Fecha" valor="12/10/2026" />
      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Todos los campos son obligatorios. El monto se suma a los ingresos del período.
      </Text>
    </Pantalla>
  );
}
