import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Avatar, BarraProgreso, Tarjeta, styles as ui } from '@/components/ui';
import { categorias, presupuestos } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Presupuestos() {
  const c = useColores();

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>Octubre 2026 · alerta al 80%</Text>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>Gastado de lo presupuestado</Text>
        <View style={ui.filaEntre}>
          <Text style={{ color: c.texto, fontSize: 22, fontWeight: '800' }}>$318.65 / $490.00</Text>
          <Text style={{ color: c.primario, fontWeight: '700' }}>65%</Text>
        </View>
        <BarraProgreso porcentaje={65} />
      </Tarjeta>

      {presupuestos.map((p) => {
        const cat = categorias[p.categoria];
        const porcentaje = p.limite ? Math.round((p.gastado / p.limite) * 100) : 0;
        const superado = porcentaje > 100;
        const alerta = !superado && porcentaje >= 80;

        return (
          <Tarjeta
            key={p.categoria}
            estilo={{
              gap: espacio.sm,
              borderColor: superado ? c.peligro : alerta ? c.peligroMedio : c.borde,
              borderWidth: superado || alerta ? 1 : undefined,
            }}
          >
            <View style={ui.fila}>
              <Avatar categoria={p.categoria} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.texto, fontWeight: '700' }}>{cat.nombre}</Text>
                <Text style={{ color: c.textoSuave, fontSize: 12 }}>
                  {p.limite
                    ? `${formatoMonto(p.gastado)} de ${formatoMonto(p.limite)}${superado || alerta ? '' : ` · ${porcentaje}%`}`
                    : 'Sin presupuesto · no genera alertas'}
                </Text>
              </View>
              <Text style={{ color: c.primario, fontWeight: '600' }}>{p.limite ? 'Editar' : 'Asignar'}</Text>
            </View>
            {p.limite && <BarraProgreso porcentaje={porcentaje} />}
            {superado && p.limite && (
              <Text style={{ color: c.peligro, fontWeight: '700', fontSize: 12 }}>
                Límite superado · {porcentaje}% · {formatoMonto(p.gastado - p.limite)} por encima
              </Text>
            )}
            {alerta && p.limite && (
              <Text style={{ color: c.peligro, fontSize: 12 }}>
                {porcentaje}% consumido · quedan {formatoMonto(p.limite - p.gastado)}
              </Text>
            )}
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}
