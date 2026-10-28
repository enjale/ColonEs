import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import {
  Aviso,
  Boton,
  Campo,
  Casilla,
  FilaDato,
  Opciones,
  SelectorTipoRenta,
  Separador,
  Tarjeta,
} from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { PerfilFinanciero } from '@/services/perfilService';
import { espacio, useColores } from '@/theme/colores';
import {
  calcularDesglose,
  DescuentosAplicables,
  MODALIDADES,
  Modalidad,
  textoPorPeriodo,
  textoTipoRenta,
} from '@/utils/descuentos';
import { formatoMonto } from '@/utils/formato';
import { parsearMonto } from '@/utils/validacion';

function FormularioPerfil({
  perfil,
  guardarPerfil,
}: {
  perfil: PerfilFinanciero | null;
  guardarPerfil: (perfil: PerfilFinanciero) => Promise<string | null>;
}) {
  const c = useColores();

  const [salario, setSalario] = useState(perfil?.salarioBruto != null ? String(perfil.salarioBruto) : '');
  const [modalidad, setModalidad] = useState<Modalidad>(perfil?.modalidad ?? 'quincenal');
  // tipoRenta siempre definido: Firestore no acepta campos undefined al guardar
  const [marcados, setMarcados] = useState<DescuentosAplicables>({
    isss: true,
    afp: true,
    renta: true,
    ...perfil?.descuentos,
    tipoRenta: perfil?.descuentos?.tipoRenta ?? 'tramos',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const montoSalario = parsearMonto(salario);
  const desglose = calcularDesglose(montoSalario ?? 0, modalidad, marcados);
  const indiceModalidad = MODALIDADES.indexOf(modalidad);

  const guardar = async () => {
    setError(null);
    setExito(null);

    const monto = parsearMonto(salario);
    if (monto === null) {
      setError('Ingresa un salario válido: solo números mayores a cero.');
      return;
    }

    setGuardando(true);
    const fallo = await guardarPerfil({
      salarioBruto: monto,
      modalidad,
      descuentos: marcados,
    });
    setGuardando(false);

    if (fallo) {
      setError(fallo);
    } else {
      setExito('Perfil financiero actualizado correctamente.');
    }
  };

  return (
    <Pantalla pie={<Boton titulo="Guardar y recalcular" onPress={guardar} cargando={guardando} />}>
      <Campo
        etiqueta="Salario bruto mensual"
        prefijo="$"
        placeholder="0.00"
        tipo="numero"
        texto={salario}
        alCambiar={(t) => {
          setSalario(t);
          setError(null);
          setExito(null);
        }}
      />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Modalidad de pago</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          {modalidad === 'quincenal'
            ? 'Define tu período en el inicio. Quincenal: Quincena 1 (del 1 al 15) y Quincena 2 (del 16 a fin de mes).'
            : modalidad === 'semanal'
            ? 'Define tu período en el inicio. Semanal: Pagos cada semana (de lunes a domingo).'
            : 'Define tu período en el inicio. Mensual: Un solo período de pago al mes.'}
        </Text>
        <Opciones
          columnas
          seleccionada={indiceModalidad}
          alElegir={(i) => {
            setModalidad(MODALIDADES[i]);
            setError(null);
            setExito(null);
          }}
          opciones={[{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }]}
        />
      </View>

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Descuentos de ley que te aplican</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Marca solo los que te descuentan. Si trabajas por tu cuenta, quizá no te aplique ninguno.
        </Text>
        <Casilla
          titulo="ISSS"
          detalle="Seguro social · 3% (con tope)"
          marcada={marcados.isss}
          alCambiar={(v) => {
            setMarcados((m) => ({ ...m, isss: v }));
            setError(null);
            setExito(null);
          }}
        />
        <Casilla
          titulo="AFP"
          detalle="Pensiones · 7.25%"
          marcada={marcados.afp}
          alCambiar={(v) => {
            setMarcados((m) => ({ ...m, afp: v }));
            setError(null);
            setExito(null);
          }}
        />
        <Casilla
          titulo="Impuesto sobre la renta"
          detalle={`Retención ${textoTipoRenta(marcados.tipoRenta)}`}
          marcada={marcados.renta}
          alCambiar={(v) => {
            setMarcados((m) => ({ ...m, renta: v }));
            setError(null);
            setExito(null);
          }}
        />
        {marcados.renta && (
          <SelectorTipoRenta
            tipo={marcados.tipoRenta ?? 'tramos'}
            alCambiar={(tipoRenta) => {
              setMarcados((m) => ({ ...m, tipoRenta }));
              setError(null);
              setExito(null);
            }}
          />
        )}
      </View>

      <Tarjeta>
        <Text style={{ color: c.texto, fontWeight: '700', marginBottom: espacio.sm }}>
          {modalidad === 'mensual' ? 'Desglose mensual' : `Desglose ${textoPorPeriodo(modalidad)}`}
        </Text>
        <FilaDato
          etiqueta={
            modalidad === 'mensual'
              ? 'Salario bruto mensual'
              : modalidad === 'quincenal'
              ? 'Salario bruto quincenal'
              : 'Salario bruto semanal'
          }
          valor={formatoMonto(desglose.bruto)}
        />
        <FilaDato
          etiqueta="ISSS (3%, con tope)"
          valor={desglose.isss > 0 ? formatoMonto(-desglose.isss) : '$0.00'}
          color={desglose.isss > 0 ? c.peligro : c.textoSuave}
        />
        <FilaDato
          etiqueta="AFP (7.25%)"
          valor={desglose.afp > 0 ? formatoMonto(-desglose.afp) : '$0.00'}
          color={desglose.afp > 0 ? c.peligro : c.textoSuave}
        />
        <FilaDato
          etiqueta={`Renta (${textoTipoRenta(marcados.tipoRenta)})`}
          valor={desglose.renta > 0 ? formatoMonto(-desglose.renta) : '$0.00'}
          color={desglose.renta > 0 ? c.peligro : c.textoSuave}
        />
        <Separador />
        <FilaDato
          etiqueta="Total descuentos"
          valor={desglose.total > 0 ? formatoMonto(-desglose.total) : '$0.00'}
          color={desglose.total > 0 ? c.peligro : c.textoSuave}
        />
        <FilaDato
          etiqueta={modalidad === 'mensual' ? 'Neto mensual' : `Neto ${textoPorPeriodo(modalidad)}`}
          valor={formatoMonto(desglose.neto)}
          fuerte
          color={c.exito}
        />
      </Tarjeta>

      {error && <Aviso tipo="peligro" titulo={error} />}
      {exito && <Aviso tipo="exito" titulo={exito} />}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Cálculo con tablas fijas vigentes al momento del desarrollo.{' '}
        {marcados.tipoRenta === 'fija'
          ? 'Renta: 10% del salario bruto, como en servicios profesionales.'
          : 'Renta por tramos sobre el salario menos los descuentos de ISSS y AFP que apliquen.'}
      </Text>
    </Pantalla>
  );
}

export default function Perfil() {
  const c = useColores();
  const { perfil, cargando, guardarPerfil } = useSesion();

  if (cargando) {
    return (
      <Pantalla>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: espacio.xl }}>
          <ActivityIndicator size="large" color={c.primario} />
        </View>
      </Pantalla>
    );
  }

  return (
    <FormularioPerfil
      key={perfil ? 'cargado' : 'sin-perfil'}
      perfil={perfil}
      guardarPerfil={guardarPerfil}
    />
  );
}




