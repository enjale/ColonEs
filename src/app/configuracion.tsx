import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo, FilaDato, Opciones, Tarjeta } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { guardarCorreoReportes, obtenerCorreoReportes } from '@/services/perfilService';
import { APARIENCIAS, cambiarApariencia, useApariencia } from '@/theme/apariencia';
import { espacio, useColores } from '@/theme/colores';
import { correoValido } from '@/utils/validacion';

const OPCIONES_APARIENCIA = [{ titulo: 'Claro' }, { titulo: 'Oscuro' }, { titulo: 'Automático' }];

export default function Configuracion() {
  const c = useColores();
  const { usuario, cerrarSesion } = useSesion();

  // Correo para reportes (HU11): por defecto, el de la cuenta
  const [correo, setCorreo] = useState('');
  const [cargandoCorreo, setCargandoCorreo] = useState(!!usuario);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'exito' | 'peligro'; texto: string } | null>(null);

  const apariencia = useApariencia();
  const [errorApariencia, setErrorApariencia] = useState<string | null>(null);

  useEffect(() => {
    if (!usuario) return;
    obtenerCorreoReportes(usuario.uid).then(({ correo: guardado, error }) => {
      setCorreo(guardado ?? usuario.correo);
      if (error) setMensaje({ tipo: 'peligro', texto: error });
      setCargandoCorreo(false);
    });
  }, [usuario]);

  const guardarCorreo = async (nuevo: string, exito: string) => {
    if (!usuario) return;
    setMensaje(null);
    setGuardando(true);
    const { error } = await guardarCorreoReportes(usuario.uid, nuevo);
    setGuardando(false);
    if (error) {
      setMensaje({ tipo: 'peligro', texto: error });
    } else {
      setCorreo(nuevo);
      setMensaje({ tipo: 'exito', texto: exito });
    }
  };

  const guardar = () => {
    const limpio = correo.trim();
    // Formato inválido: se muestra el error y no se guarda (CA01)
    if (!correoValido(limpio)) {
      setMensaje({ tipo: 'peligro', texto: 'El formato del correo electrónico no es válido.' });
      return;
    }
    guardarCorreo(limpio, 'Correo guardado.');
  };

  const elegirApariencia = async (indice: number) => {
    setErrorApariencia(await cambiarApariencia(APARIENCIAS[indice]));
  };

  return (
    <Pantalla>
      <Tarjeta estilo={{ gap: espacio.md }}>
        <Text style={{ color: c.texto, fontWeight: '700' }}>Correo para reportes</Text>
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>Se usará al compartir el reporte de cierre mensual.</Text>
        {cargandoCorreo ? (
          <ActivityIndicator color={c.primario} />
        ) : (
          <>
            <Campo
              etiqueta="Correo electrónico"
              placeholder="tucorreo@ejemplo.com"
              tipo="correo"
              texto={correo}
              alCambiar={(t) => {
                setCorreo(t);
                setMensaje(null);
              }}
            />
            {usuario && correo.trim() !== usuario.correo && (
              <Pressable
                onPress={() => guardarCorreo(usuario.correo, 'Se usará el correo de tu cuenta.')}
                disabled={guardando}
                accessibilityRole="button"
              >
                <Text style={{ color: c.primario, fontWeight: '600', fontSize: 13 }}>
                  Usar el correo de mi cuenta ({usuario.correo})
                </Text>
              </Pressable>
            )}
            {mensaje && <Aviso tipo={mensaje.tipo} titulo={mensaje.texto} />}
            <Boton titulo="Guardar" onPress={guardar} cargando={guardando} />
            {correo.trim() !== '' && (
              <Boton
                titulo="Eliminar correo"
                variante="peligro"
                icono="trash-outline"
                onPress={() => guardarCorreo('', 'Correo eliminado.')}
              />
            )}
          </>
        )}
      </Tarjeta>

      <Tarjeta estilo={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '700' }}>Apariencia</Text>
        <Opciones
          columnas
          seleccionada={APARIENCIAS.indexOf(apariencia)}
          alElegir={elegirApariencia}
          opciones={OPCIONES_APARIENCIA}
        />
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          {apariencia === 'automatico' ? 'Sigue el tema de tu teléfono.' : 'Se mantiene aunque cambie el tema del teléfono.'}
        </Text>
        {errorApariencia && <Aviso tipo="alerta" titulo={errorApariencia} />}
      </Tarjeta>

      <Tarjeta>
        <FilaDato etiqueta="Cuenta" valor={usuario?.correo ?? '—'} />
        <FilaDato etiqueta="Moneda" valor="USD ($)" />
        <FilaDato etiqueta="Versión" valor={Constants.expoConfig?.version ?? '—'} />
      </Tarjeta>

      <Boton
        titulo="Cerrar sesión"
        variante="peligro"
        icono="log-out-outline"
        onPress={async () => {
          const error = await cerrarSesion();
          if (error) Alert.alert('No se pudo cerrar sesión', error);
          else router.replace('/');
        }}
      />
    </Pantalla>
  );
}
