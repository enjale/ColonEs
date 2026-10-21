import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo, Casilla, FilaDato, Opciones, Separador, Tarjeta } from '@/components/ui';
import { descuentos } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Perfil() {
  const c = useColores();

  return (
    <Pantalla pie={<Boton titulo="Guardar y recalcular" />}>
      <Campo etiqueta="Salario bruto mensual" prefijo="$" valor="1,200.00" tipo="numero" />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Modalidad de pago</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Define tu período en el inicio. Quincenal: Quincena 1 (del 1 al 15) y Quincena 2 (del 16 a fin de mes).
        </Text>
        <Opciones columnas seleccionada={1} opciones={[{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }]} />
      </View>

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Descuentos de ley que te aplican</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Marca solo los que te descuentan. Si trabajas por tu cuenta, quizá no te aplique ninguno.
        </Text>
        <Casilla titulo="ISSS" detalle="Seguro social · 3% (con tope)" marcada />
        <Casilla titulo="AFP" detalle="Pensiones · 7.25%" marcada />
        <Casilla titulo="Impuesto sobre la renta" detalle="Retención según tramo" marcada />
      </View>

      <Tarjeta>
        <Text style={{ color: c.texto, fontWeight: '700', marginBottom: espacio.sm }}>Desglose por quincena</Text>
        <FilaDato etiqueta="Salario bruto quincenal" valor={formatoMonto(descuentos.bruto)} />
        <FilaDato etiqueta="ISSS (3%, con tope)" valor={formatoMonto(-descuentos.isss)} color={c.peligro} />
        <FilaDato etiqueta="AFP (7.25%)" valor={formatoMonto(-descuentos.afp)} color={c.peligro} />
        <FilaDato etiqueta="Renta (según tramo)" valor={formatoMonto(-descuentos.renta)} color={c.peligro} />
        <Separador />
        <FilaDato etiqueta="Total descuentos" valor={formatoMonto(-descuentos.total)} color={c.peligro} />
        <FilaDato etiqueta="Neto por quincena" valor={formatoMonto(descuentos.neto)} fuerte color={c.exito} />
      </Tarjeta>

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Cálculo con tablas fijas vigentes al momento del desarrollo. Renta sobre salario menos los descuentos de ISSS y AFP
        que apliquen. Valores de ejemplo.
      </Text>
    </Pantalla>
  );
}
