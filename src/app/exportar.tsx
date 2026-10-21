import { Ionicons } from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Opciones, Tarjeta, styles as ui } from '@/components/ui';
import { categorias, gastos } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';

const COLUMNAS = ['Nombre', 'Categoría', 'Monto', 'Fecha', 'Estado'];

export default function Exportar() {
  const c = useColores();
  const vistaPrevia = gastos.slice(0, 4);

  return (
    <Pantalla pie={<Boton titulo="Generar archivo .xlsx" variante="exito" icono="download-outline" />}>
      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Período a exportar</Text>
        <Opciones
          columnas
          seleccionada={0}
          opciones={[{ titulo: 'Octubre 2026' }, { titulo: 'Septiembre 2026' }, { titulo: 'Agosto 2026' }]}
        />
      </View>

      <Tarjeta estilo={[ui.fila, { gap: espacio.md }]}>
        <View style={[ui.avatar, { backgroundColor: c.exitoSuave, borderRadius: 10 }]}>
          <Ionicons name="document-outline" size={22} color={c.exito} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.texto, fontWeight: '700' }}>colon-es_gastos_2026-10.xlsx</Text>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>9 gastos · 7 pagados · 2 pendientes</Text>
        </View>
      </Tarjeta>

      <Text style={{ color: c.texto, fontWeight: '700' }}>Vista previa</Text>
      <Tarjeta estilo={{ padding: 0, overflow: 'hidden' }}>
        <View style={[styles.fila, { backgroundColor: c.superficieAlt }]}>
          {COLUMNAS.map((col) => (
            <Text key={col} style={[styles.celda, { color: c.textoSuave, fontWeight: '700' }]} numberOfLines={1}>
              {col}
            </Text>
          ))}
        </View>
        {vistaPrevia.map((g) => (
          <View key={g.id} style={[styles.fila, { borderTopColor: c.borde, borderTopWidth: StyleSheet.hairlineWidth }]}>
            {[g.nombre, categorias[g.categoria].nombre, g.monto.toFixed(2), g.fecha.replace(' 2026', ''), g.estado].map(
              (valor, i) => (
                <Text key={i} style={[styles.celda, { color: c.texto }]} numberOfLines={1}>
                  {valor}
                </Text>
              ),
            )}
          </View>
        ))}
        <Text style={{ color: c.textoSuave, fontSize: 12, padding: espacio.md }}>… 5 filas más</Text>
      </Tarjeta>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', paddingHorizontal: espacio.sm, paddingVertical: espacio.sm },
  celda: { flex: 1, fontSize: 11, paddingHorizontal: 2 },
});
