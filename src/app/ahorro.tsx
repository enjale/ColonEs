import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo, FilaMovimiento, Interruptor, Opciones, Separador, Tarjeta, TituloSeccion, styles as ui } from '@/components/ui';
import { aportesAhorro } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';

export default function Ahorro() {
  const c = useColores();

  return (
    <Pantalla>
      <View style={ui.fila}>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.menta, borderColor: c.menta }}>
          <Text style={{ color: c.texto, fontSize: 12 }}>Ahorrado este período</Text>
          <Text style={{ color: c.texto, fontSize: 22, fontWeight: '800' }}>$50.00</Text>
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1 }}>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Total acumulado</Text>
          <Text style={{ color: c.texto, fontSize: 22, fontWeight: '800' }}>$150.00</Text>
        </Tarjeta>
      </View>

      <Tarjeta estilo={{ gap: espacio.lg }}>
        <Interruptor titulo="Ahorro automático" detalle="Se descuenta del saldo disponible" activo />
        <Campo etiqueta="Monto por aporte" prefijo="$" valor="50.00" tipo="numero" />
        <View style={{ gap: espacio.sm }}>
          <Text style={{ color: c.texto, fontWeight: '600' }}>Frecuencia</Text>
          <Opciones columnas seleccionada={1} opciones={[{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }]} />
        </View>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Próximo aporte: 16 oct 2026. Se aplica al abrir la app ese día o después. Los cambios rigen desde el siguiente aporte.
        </Text>
        <Boton titulo="Guardar configuración" />
      </Tarjeta>

      <TituloSeccion>Movimientos de ahorro</TituloSeccion>
      <Tarjeta>
        {aportesAhorro.map((a, i) => (
          <View key={a.id}>
            {i > 0 && <Separador />}
            <FilaMovimiento nombre="Aporte quincenal" detalle={a.fecha} monto={a.monto} estado="aplicado" />
          </View>
        ))}
      </Tarjeta>
    </Pantalla>
  );
}
