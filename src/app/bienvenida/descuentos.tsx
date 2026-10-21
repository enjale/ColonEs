import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Casilla, FilaDato, Opciones, Separador, Tarjeta } from '@/components/ui';
import { descuentos } from '@/data/maqueta';
import { espacio, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function BienvenidaDescuentos() {
  const c = useColores();

  return (
    <Pantalla pie={<Boton titulo="Guardar y empezar" variante="exito" onPress={() => router.replace('/inicio')} />}>
      <View style={{ gap: espacio.xs }}>
        <Text style={{ color: c.texto, fontSize: 24, fontWeight: '800' }}>¿Te hacen descuentos de ley?</Text>
        <Text style={{ color: c.textoSuave }}>
          ISSS, AFP o impuesto sobre la renta. Si trabajas por tu cuenta, es probable que no.
        </Text>
      </View>

      <Tarjeta estilo={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: c.texto }}>Salario $1,200.00 mensual · Pago quincenal</Text>
        <Text style={{ color: c.primario, fontWeight: '700' }} onPress={() => router.back()}>
          Cambiar
        </Text>
      </Tarjeta>

      <Opciones
        columnas
        seleccionada={0}
        opciones={[{ titulo: 'Sí, elijo cuáles' }, { titulo: 'No, recibo el total' }]}
      />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Marca los que te aplican</Text>
        <Casilla titulo="ISSS" detalle="Seguro social · 3% (con tope)" marcada />
        <Casilla titulo="AFP" detalle="Pensiones · 7.25%" marcada />
        <Casilla titulo="Impuesto sobre la renta" detalle="Retención según tramo" marcada />
      </View>

      <Tarjeta>
        <FilaDato etiqueta="Bruto por quincena" valor={formatoMonto(descuentos.bruto)} />
        <FilaDato etiqueta="ISSS" valor={formatoMonto(-descuentos.isss)} color={c.peligro} />
        <FilaDato etiqueta="AFP" valor={formatoMonto(-descuentos.afp)} color={c.peligro} />
        <FilaDato etiqueta="Renta" valor={formatoMonto(-descuentos.renta)} color={c.peligro} />
        <Separador />
        <FilaDato etiqueta="Recibes por quincena" valor={formatoMonto(descuentos.neto)} fuerte color={c.exito} />
      </Tarjeta>

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Podrás cambiar tu salario y descuentos cuando quieras en Más → Perfil financiero.
      </Text>
    </Pantalla>
  );
}
