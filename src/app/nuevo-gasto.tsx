import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo, Interruptor, Opciones, Tarjeta } from '@/components/ui';
import { categorias } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';

export default function NuevoGasto() {
  const c = useColores();

  return (
    <Pantalla pie={<Boton titulo="Guardar gasto" variante="exito" onPress={() => router.back()} />}>
      <Campo etiqueta="Monto" prefijo="$" placeholder="0.00" tipo="numero" />
      <Campo etiqueta="Nombre del gasto" placeholder="Ej. Supermercado" />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Categoría</Text>
        <Opciones columnas seleccionada={0} opciones={Object.values(categorias).map((cat) => ({ titulo: cat.nombre }))} />
      </View>

      <Campo etiqueta="Fecha" valor="12/10/2026" />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Estado</Text>
        <Opciones
          seleccionada={0}
          opciones={[
            { titulo: 'Pagado', detalle: 'Se descuenta del saldo' },
            { titulo: 'Pendiente', detalle: 'No afecta el saldo aún' },
          ]}
        />
      </View>

      <Tarjeta estilo={{ gap: espacio.md }}>
        <Interruptor titulo="Gasto recurrente" detalle="Ej. recibo de luz, internet, cuota mensual" activo={false} />
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>Se repite</Text>
        <Opciones columnas seleccionada={2} opciones={[{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }]} />
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Cada período se creará como pendiente en la misma fecha. Si el monto cambia (como la luz), lo ajustas al pagarlo.
        </Text>
      </Tarjeta>

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>Todos los campos son obligatorios.</Text>
    </Pantalla>
  );
}
