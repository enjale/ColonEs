import { Ionicons } from '@react-native-vector-icons/ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { FilaMovimiento, Opciones, Separador, Tarjeta, styles as ui } from '@/components/ui';
import { categorias, gastos, periodo, resumen } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Gastos() {
  const c = useColores();

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>Quincena 1 · {periodo.rangoCorto}</Text>

      <View style={ui.fila}>
        <Pressable
          onPress={() => router.push('/calendario')}
          style={[ui.chip, ui.fila, { borderColor: c.borde, backgroundColor: c.superficie, gap: 6 }]}
        >
          <Ionicons name="calendar-outline" size={16} color={c.primario} />
          <Text style={{ color: c.primario, fontWeight: '600' }}>Calendario</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/exportar')}
          style={[ui.chip, ui.fila, { borderColor: c.borde, backgroundColor: c.superficie, gap: 6 }]}
        >
          <Ionicons name="download-outline" size={16} color={c.primario} />
          <Text style={{ color: c.primario, fontWeight: '600' }}>Exportar</Text>
        </Pressable>
      </View>

      <View style={ui.fila}>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.exitoSuave }}>
          <Text style={{ color: c.exito, fontSize: 12, fontWeight: '600' }}>Pagado</Text>
          <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>{formatoMonto(resumen.gastado)}</Text>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>7 gastos</Text>
        </Tarjeta>
        <Tarjeta estilo={{ flex: 1, backgroundColor: c.pendienteSuave }}>
          <Text style={{ color: c.pendiente, fontSize: 12, fontWeight: '600' }}>Pendiente</Text>
          <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>{formatoMonto(resumen.pendientes)}</Text>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>2 gastos · no restan del saldo</Text>
        </Tarjeta>
      </View>

      <Pressable onPress={() => router.push('/recurrentes')}>
        <Tarjeta estilo={ui.filaEntre}>
          <Ionicons name="repeat" size={22} color={c.primario} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.texto, fontWeight: '700' }}>Gastos recurrentes</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>5 activos · $188.75 al mes</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textoSuave} />
        </Tarjeta>
      </Pressable>

      <Opciones
        columnas
        seleccionada={0}
        opciones={[{ titulo: 'Todos' }, { titulo: 'Pagados' }, { titulo: 'Pendientes' }]}
      />

      <Tarjeta>
        {gastos.map((g, i) => (
          <View key={g.id}>
            {i > 0 && <Separador />}
            <FilaMovimiento
              categoria={g.categoria}
              nombre={g.nombre}
              detalle={`${categorias[g.categoria].nombre} · ${g.fecha}${g.recurrente ? ` · ${g.recurrente}` : ''}`}
              monto={g.monto}
              estado={g.estado}
              pie={
                g.estado === 'pendiente' && (
                  <Pressable style={[ui.chip, { borderColor: c.exito, alignSelf: 'flex-end' }]}>
                    <Text style={{ color: c.exito, fontWeight: '600', fontSize: 12 }}>Marcar como pagado</Text>
                  </Pressable>
                )
              }
            />
          </View>
        ))}
      </Tarjeta>
      <View style={{ height: espacio.sm }} />
    </Pantalla>
  );
}
