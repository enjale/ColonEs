import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Casilla, FilaDato, Opciones, SelectorTipoRenta, Separador, Tarjeta } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { espacio, useColores } from '@/theme/colores';
import {
  calcularDesglose,
  DescuentosAplicables,
  MODALIDADES,
  nombreModalidad,
  textoPorPeriodo,
  textoTipoRenta,
} from '@/utils/descuentos';
import { formatoMonto } from '@/utils/formato';
import { parsearMonto } from '@/utils/validacion';

const NINGUNO: DescuentosAplicables = { isss: false, afp: false, renta: false, tipoRenta: 'tramos' };

// HU02: elegir qué descuentos de ley aplican, ver el neto y guardar el perfil
export default function BienvenidaDescuentos() {
  const c = useColores();
  const { guardarPerfil } = useSesion();
  const params = useLocalSearchParams<{ salario: string; modalidad: string }>();
  const salario = parsearMonto(params.salario ?? '');
  const modalidad = MODALIDADES.find((m) => m === params.modalidad);

  const [tieneDescuentos, setTieneDescuentos] = useState(true);
  const [marcados, setMarcados] = useState<DescuentosAplicables>({
    isss: true,
    afp: true,
    renta: true,
    tipoRenta: 'tramos',
  });
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Si se llega sin datos del paso 1 (por ejemplo, con un enlace directo), volver a pedirlos
  if (salario === null || !modalidad) {
    return (
      <Pantalla pie={<Boton titulo="Volver al paso 1" onPress={() => router.replace('/bienvenida/salario')} />}>
        <Aviso tipo="alerta" titulo="Faltan los datos de tu salario." detalle="Ingrésalos de nuevo para continuar." />
      </Pantalla>
    );
  }

  const aplicados = tieneDescuentos ? marcados : NINGUNO;
  const desglose = calcularDesglose(salario, modalidad, aplicados);
  const periodo = textoPorPeriodo(modalidad);

  const marcar = (clave: keyof DescuentosAplicables) => (valor: boolean) => {
    setMarcados({ ...marcados, [clave]: valor });
    setError(null);
  };

  const guardar = async () => {
    if (tieneDescuentos && !marcados.isss && !marcados.afp && !marcados.renta) {
      setError('Marca al menos un descuento, o elige "No, recibo el total".');
      return;
    }
    setGuardando(true);
    const fallo = await guardarPerfil({ salarioBruto: salario, modalidad, descuentos: aplicados });
    setGuardando(false);
    if (fallo) {
      setError(fallo);
      return;
    }
    // Paso 3: ofrecer el ahorro automático (el perfil ya quedó guardado)
    router.push('/bienvenida/ahorro');
  };

  return (
    <Pantalla pie={<Boton titulo="Guardar y continuar" variante="exito" onPress={guardar} cargando={guardando} />}>
      <View style={{ gap: espacio.xs }}>
        <Text style={{ color: c.texto, fontSize: 24, fontWeight: '800' }}>¿Te hacen descuentos de ley?</Text>
        <Text style={{ color: c.textoSuave }}>
          ISSS, AFP o impuesto sobre la renta. Si trabajas por tu cuenta, es probable que no.
        </Text>
      </View>

      <Tarjeta estilo={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: c.texto, flexShrink: 1 }}>
          Salario {formatoMonto(salario)} mensual · {nombreModalidad(modalidad)}
        </Text>
        <Text style={{ color: c.primario, fontWeight: '700' }} onPress={() => router.back()}>
          Cambiar
        </Text>
      </Tarjeta>

      <Opciones
        columnas
        seleccionada={tieneDescuentos ? 0 : 1}
        alElegir={(i) => {
          setTieneDescuentos(i === 0);
          setError(null);
        }}
        opciones={[{ titulo: 'Sí, elijo cuáles' }, { titulo: 'No, recibo el total' }]}
      />

      {tieneDescuentos && (
        <View style={{ gap: espacio.sm }}>
          <Text style={{ color: c.texto, fontWeight: '600' }}>Marca los que te aplican</Text>
          <Casilla titulo="ISSS" detalle="Seguro social · 3% (con tope)" marcada={marcados.isss} alCambiar={marcar('isss')} />
          <Casilla titulo="AFP" detalle="Pensiones · 7.25%" marcada={marcados.afp} alCambiar={marcar('afp')} />
          <Casilla
            titulo="Impuesto sobre la renta"
            detalle={`Retención ${textoTipoRenta(marcados.tipoRenta)}`}
            marcada={marcados.renta}
            alCambiar={marcar('renta')}
          />
          {marcados.renta && (
            <SelectorTipoRenta
              tipo={marcados.tipoRenta ?? 'tramos'}
              alCambiar={(tipoRenta) => setMarcados({ ...marcados, tipoRenta })}
            />
          )}
        </View>
      )}

      <Tarjeta>
        <FilaDato etiqueta={`Bruto ${periodo}`} valor={formatoMonto(desglose.bruto)} />
        {aplicados.isss && <FilaDato etiqueta="ISSS" valor={formatoMonto(-desglose.isss)} color={c.peligro} />}
        {aplicados.afp && <FilaDato etiqueta="AFP" valor={formatoMonto(-desglose.afp)} color={c.peligro} />}
        {aplicados.renta && (
          <FilaDato
            etiqueta={`Renta (${textoTipoRenta(aplicados.tipoRenta)})`}
            valor={formatoMonto(-desglose.renta)}
            color={c.peligro}
          />
        )}
        {desglose.total > 0 && (
          <FilaDato etiqueta="Total descuentos" valor={formatoMonto(-desglose.total)} color={c.peligro} />
        )}
        <Separador />
        <FilaDato etiqueta={`Recibes ${periodo}`} valor={formatoMonto(desglose.neto)} fuerte color={c.exito} />
      </Tarjeta>

      {error && <Aviso tipo="alerta" titulo={error} />}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Podrás cambiar tu salario y descuentos cuando quieras en Más → Perfil financiero.
      </Text>
    </Pantalla>
  );
}
