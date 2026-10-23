import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, Boton, FilaDato, Separador, Tarjeta, styles as ui } from '@/components/ui';
import { categorias, gastos, presupuestos, resumen } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Reporte() {
  const c = useColores();
  const porCategoria = presupuestos.filter((p) => p.gastado > 0);
  const pendientes = gastos.filter((g) => g.estado === 'pendiente');

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>Octubre 2026 · en curso (quincena 1)</Text>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <View style={ui.filaEntre}>
          <View>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>Colón-ES · Reporte mensual</Text>
            <Text style={{ color: c.texto, fontSize: 20, fontWeight: '800' }}>Octubre 2026</Text>
          </View>
          <View style={[ui.avatar, { backgroundColor: c.primario }]}>
            <Text style={{ color: c.sobrePrimario, fontWeight: '800', fontSize: 18 }}>₡</Text>
          </View>
        </View>
        <Separador />
        <FilaDato etiqueta="Ingresos totales" valor={formatoMonto(resumen.ingresos)} color={c.exito} />
        <FilaDato etiqueta="Gastos pagados" valor={formatoMonto(-resumen.gastado)} />
        <FilaDato etiqueta="Ahorro del período" valor={formatoMonto(-resumen.ahorro)} />
        <Separador />
        <FilaDato etiqueta="Saldo final" valor={formatoMonto(resumen.saldo)} fuerte />

        <Text style={{ color: c.texto, fontWeight: '700', marginTop: espacio.md }}>Gastos por categoría</Text>
        {porCategoria.map((p) => (
          <View key={p.categoria} style={[ui.fila, { paddingVertical: 4 }]}>
            <Avatar categoria={p.categoria} />
            <Text style={{ color: c.texto, flex: 1 }}>{categorias[p.categoria].nombre}</Text>
            <Text style={{ color: c.texto, fontWeight: '600' }}>{formatoMonto(p.gastado)}</Text>
          </View>
        ))}

        <Text style={{ color: c.pendiente, fontWeight: '700', marginTop: espacio.md }}>
          Pagos pendientes · {formatoMonto(resumen.pendientes)}
        </Text>
        {pendientes.map((g) => (
          <FilaDato key={g.id} etiqueta={g.nombre} valor={formatoMonto(g.monto)} />
        ))}
      </Tarjeta>

      <Boton titulo="Generar reporte ahora" icono="document-text-outline" />
      <Boton titulo="Compartir por correo" variante="secundario" icono="mail-outline" />
      <Boton titulo="Exportar a Excel" variante="secundario" icono="download-outline" onPress={() => router.push('/exportar')} />

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        El correo se abre en tu aplicación de correo; Colón-ES no envía correos directamente. El reporte se genera solo al
        cerrar el mes, o antes si lo pides.
      </Text>
    </Pantalla>
  );
}
