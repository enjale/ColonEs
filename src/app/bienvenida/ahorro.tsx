import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo, Opciones, Tarjeta } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { guardarConfiguracionAhorro } from '@/services/ahorroService';
import { espacio, useColores } from '@/theme/colores';
import { calcularDesglose, MODALIDADES, Modalidad, textoPorPeriodo } from '@/utils/descuentos';
import { formatoMonto } from '@/utils/formato';
import { parsearMonto } from '@/utils/validacion';

const OPCIONES_RESPUESTA = [
  { titulo: 'Sí, quiero ahorrar', detalle: 'Elige cuánto y cada cuánto' },
  { titulo: 'No, por ahora no', detalle: 'Puedes activarlo después en Más → Ahorro automático' },
];
const OPCIONES_FRECUENCIA = [{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }];

// Al terminar el registro: quitar los pasos de la pila para que "atrás" no regrese aquí
function entrarAlInicio() {
  router.dismissAll();
  router.replace('/inicio');
}

// HU08: paso 3 del registro, ofrecer el ahorro automático. Si no lo quiere, entra al inicio.
export default function BienvenidaAhorro() {
  const c = useColores();
  const { usuario, perfil } = useSesion();

  const [quiereAhorrar, setQuiereAhorrar] = useState(false);
  const [monto, setMonto] = useState('');
  // Por defecto, la misma frecuencia con la que le pagan
  const [frecuencia, setFrecuencia] = useState<Modalidad>(perfil?.modalidad ?? 'quincenal');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lo que recibe por período de ahorro, como referencia para elegir el monto
  const netoPorPeriodo = perfil ? calcularDesglose(perfil.salarioBruto, frecuencia, perfil.descuentos).neto : null;

  const responder = (indice: number) => {
    setError(null);
    if (indice === 1) {
      entrarAlInicio();
      return;
    }
    setQuiereAhorrar(true);
  };

  const guardar = async () => {
    // Monto y frecuencia obligatorios (HU08 CA01); la frecuencia siempre tiene valor
    const valor = parsearMonto(monto);
    if (valor === null) {
      setError('Ingresa un monto de ahorro válido mayor a cero.');
      return;
    }
    if (!usuario) {
      setError('Tu sesión expiró. Vuelve a iniciar sesión.');
      return;
    }
    setGuardando(true);
    const { error: fallo } = await guardarConfiguracionAhorro(usuario.uid, { activo: true, monto: valor, frecuencia });
    setGuardando(false);
    if (fallo) {
      setError(fallo);
      return;
    }
    entrarAlInicio();
  };

  return (
    <Pantalla
      pie={
        quiereAhorrar ? (
          <Boton titulo="Guardar y empezar" variante="exito" onPress={guardar} cargando={guardando} />
        ) : undefined
      }
    >
      <View style={{ gap: espacio.xs }}>
        <Text style={{ color: c.texto, fontSize: 24, fontWeight: '800' }}>¿Quieres ahorrar automáticamente?</Text>
        <Text style={{ color: c.textoSuave }}>
          Apartamos un monto fijo cada semana, quincena o mes, y lo descontamos de tu saldo disponible.
        </Text>
      </View>

      <Opciones seleccionada={quiereAhorrar ? 0 : -1} alElegir={responder} opciones={OPCIONES_RESPUESTA} />

      {quiereAhorrar && (
        <>
          <View style={{ gap: espacio.sm }}>
            <Text style={{ color: c.texto, fontWeight: '600' }}>¿Cada cuánto quieres ahorrar?</Text>
            <Opciones
              columnas
              seleccionada={MODALIDADES.indexOf(frecuencia)}
              alElegir={(i) => {
                setFrecuencia(MODALIDADES[i]);
                setError(null);
              }}
              opciones={OPCIONES_FRECUENCIA}
            />
          </View>

          <Campo
            etiqueta={`Monto a ahorrar ${textoPorPeriodo(frecuencia)}`}
            prefijo="$"
            placeholder="0.00"
            tipo="numero"
            texto={monto}
            alCambiar={(t) => {
              setMonto(t);
              setError(null);
            }}
          />

          {netoPorPeriodo !== null && (
            <Tarjeta>
              <Text style={{ color: c.textoSuave, fontSize: 12 }}>
                Recibes {formatoMonto(netoPorPeriodo)} {textoPorPeriodo(frecuencia)} después de tus descuentos.
              </Text>
            </Tarjeta>
          )}
        </>
      )}

      {error && <Aviso tipo="alerta" titulo={error} />}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>
        Podrás cambiar o desactivar tu ahorro cuando quieras en Más → Ahorro automático.
      </Text>
    </Pantalla>
  );
}
