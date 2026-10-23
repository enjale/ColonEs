import { Link, router } from 'expo-router';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, FilaMovimiento, Tarjeta, TituloSeccion, styles as ui } from '@/components/ui';
import { descuentos, ingresosExtra, periodo, resumen } from '@/data/maqueta';
import { espacio, sobreDegradado, useColores } from '@/theme/colores';
import { formatoMonto } from '@/utils/formato';

export default function Ingresos() {
  const c = useColores();

  return (
    <Pantalla>
      <Text style={{ color: c.textoSuave }}>Quincena 1 · {periodo.rangoCorto}</Text>

      <Tarjeta estilo={{ backgroundColor: c.primario, borderColor: c.primario }}>
        <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>Ingresos de la quincena</Text>
        <Text style={{ color: sobreDegradado.texto, fontSize: 32, fontWeight: '800' }}>{formatoMonto(resumen.ingresos)}</Text>
        <Text style={{ color: sobreDegradado.textoSuave, fontSize: 12 }}>Salario neto + ingresos extra</Text>
      </Tarjeta>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <View style={ui.filaEntre}>
          <View>
            <Text style={{ color: c.texto, fontWeight: '700' }}>Salario neto</Text>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>Quincena 1 · después de tus descuentos de ley</Text>
          </View>
          <Text style={{ color: c.exito, fontWeight: '800' }}>{formatoMonto(descuentos.neto)}</Text>
        </View>
        <Link href="/perfil" style={{ color: c.primario, fontWeight: '600' }}>
          Ver desglose de descuentos
        </Link>
      </Tarjeta>

      <TituloSeccion accion={<Text style={{ color: c.textoSuave }}>1 registro</Text>}>Ingresos extra</TituloSeccion>
      <Tarjeta>
        {ingresosExtra.map((i) => (
          <FilaMovimiento key={i.id} nombre={i.nombre} detalle={i.fecha} monto={i.monto} esIngreso />
        ))}
      </Tarjeta>
      <Text style={{ color: c.textoSuave, fontSize: 12 }}>Bonos y aguinaldo también se registran aquí con su nombre y monto.</Text>

      <Boton titulo="Agregar ingreso extra" variante="exito" icono="add" onPress={() => router.push('/nuevo-ingreso')} />
    </Pantalla>
  );
}
