import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo, Opciones } from '@/components/ui';
import { espacio, useColores } from '@/theme/colores';

export default function BienvenidaSalario() {
  const c = useColores();

  return (
    <Pantalla pie={<Boton titulo="Continuar" onPress={() => router.push('/bienvenida/descuentos')} />}>
      <View style={{ gap: espacio.xs }}>
        <Text style={{ color: c.texto, fontSize: 24, fontWeight: '800' }}>¿Cuánto es tu salario?</Text>
        <Text style={{ color: c.textoSuave }}>
          Ingresa tu salario bruto mensual, antes de descuentos. Con esto calculamos tus ingresos de cada período.
        </Text>
      </View>

      <Campo etiqueta="Salario bruto mensual" prefijo="$" valor="1,200.00" tipo="numero" />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>¿Cada cuánto te pagan?</Text>
        <Opciones
          seleccionada={1}
          opciones={[
            { titulo: 'Semanal', detalle: 'Cada semana, de lunes a domingo' },
            { titulo: 'Quincenal', detalle: 'Quincena 1 (1–15) y Quincena 2 (16–fin de mes)' },
            { titulo: 'Mensual', detalle: 'Una vez al mes' },
          ]}
        />
      </View>
    </Pantalla>
  );
}
