import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, FilaDato, Opciones, Separador, Tarjeta, TituloSeccion, styles as ui } from '@/components/ui';
import { categorias, historial } from '@/data/maqueta';
import { espacio, sobreDegradado, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Historial() {
  const c = useColores();
  const mes = historial.seleccionado;

  return (
    <Pantalla>
      <View style={ui.filaEntre}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Selecciona mes y año</Text>
        <View style={[ui.fila, { gap: 4 }]}>
          <Ionicons name="lock-closed-outline" size={14} color={c.textoSuave} />
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Solo lectura</Text>
        </View>
      </View>
      <Opciones columnas seleccionada={0} opciones={historial.meses.map((m) => ({ titulo: m }))} />

      <Tarjeta estilo={{ backgroundColor: c.primario, borderColor: c.primario }}>
        <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>Saldo final · {mes.mes.toLowerCase()}</Text>
        <Text style={{ color: sobreDegradado.texto, fontSize: 32, fontWeight: '800' }}>{formatoMonto(mes.saldo)}</Text>
      </Tarjeta>

      <Tarjeta>
        <FilaDato etiqueta="Ingresos" valor={formatoMonto(mes.ingresos)} color={c.exito} />
        <FilaDato etiqueta="Gastos" valor={formatoMonto(mes.gastos)} />
        <FilaDato etiqueta="Pendientes" valor={formatoMonto(mes.pendientes)} />
        <FilaDato etiqueta="Ahorro" valor={formatoMonto(mes.ahorro)} />
      </Tarjeta>

      <TituloSeccion>Gastos por categoría</TituloSeccion>
      <Tarjeta>
        {mes.porCategoria.map((g, i) => (
          <View key={g.categoria}>
            {i > 0 && <Separador />}
            <View style={ui.fila}>
              <Avatar categoria={g.categoria} />
              <Text style={{ color: c.texto, flex: 1 }}>{categorias[g.categoria].nombre}</Text>
              <Text style={{ color: c.texto, fontWeight: '700' }}>{formatoMonto(g.monto)}</Text>
            </View>
          </View>
        ))}
      </Tarjeta>

      <Tarjeta estilo={[ui.fila, { gap: espacio.md }]}>
        <Ionicons name="document-text-outline" size={22} color={c.primario} />
        <View>
          <Text style={{ color: c.texto, fontWeight: '600' }}>Reporte de cierre guardado</Text>
          <Text style={{ color: c.textoSuave, fontSize: 12 }}>Generado el 30 sep 2026</Text>
        </View>
      </Tarjeta>
    </Pantalla>
  );
}
