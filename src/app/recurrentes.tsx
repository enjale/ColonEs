import { router } from 'expo-router';
import { Switch, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, Boton, Separador, Tarjeta, styles as ui } from '@/components/ui';
import { recurrentes } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Recurrentes() {
  const c = useColores();

  return (
    <Pantalla>
      <Tarjeta estilo={{ backgroundColor: c.primarioSuave, borderColor: c.primarioSuave }}>
        <Text style={{ color: c.primario, fontSize: 12, fontWeight: '600' }}>Comprometido cada mes</Text>
        <Text style={{ color: c.texto, fontSize: 28, fontWeight: '800' }}>$188.75</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>5 gastos activos · se crean como pendientes en su fecha</Text>
      </Tarjeta>

      <Tarjeta>
        {recurrentes.map((r, i) => (
          <View key={r.id}>
            {i > 0 && <Separador />}
            <View style={ui.fila}>
              <Avatar categoria={r.categoria} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.texto, fontWeight: '600' }}>{r.nombre}</Text>
                <Text style={{ color: c.textoSuave, fontSize: 12 }}>{r.detalle}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: espacio.xs }}>
                <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(r.monto)}</Text>
                <Switch value={r.activo} trackColor={{ true: c.exito, false: c.borde }} thumbColor={c.sobrePrimario} />
              </View>
            </View>
          </View>
        ))}
      </Tarjeta>

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Desactiva el interruptor para pausar un gasto sin borrarlo. Los gastos ya creados no cambian.
      </Text>

      <Boton titulo="Nuevo gasto recurrente" icono="add" onPress={() => router.push('/nuevo-gasto')} />
    </Pantalla>
  );
}
