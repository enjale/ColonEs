import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { useColores } from '@/theme/colores';
import { CLAVE_MINIMA, validarRegistro } from '@/utils/validacion';

export default function Registro() {
  const c = useColores();
  const { registrarse } = useSesion();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Envuelve un setter para limpiar el error al escribir
  const alCambiar = (set: (t: string) => void) => (t: string) => {
    set(t);
    setError(null);
  };

  const crearCuenta = async () => {
    const invalido = validarRegistro({ nombre, correo, clave, confirmacion });
    if (invalido) {
      setError(invalido);
      return;
    }
    setEnviando(true);
    const fallo = await registrarse(nombre, correo, clave);
    setEnviando(false);
    if (fallo) setError(fallo);
    else router.replace('/bienvenida/salario');
  };

  return (
    <Pantalla pie={<Boton titulo="Crear cuenta" onPress={crearCuenta} cargando={enviando} />}>
      <Text style={{ color: c.textoSuave }}>Luego te preguntaremos tu salario y tus descuentos de ley.</Text>
      <Campo etiqueta="Nombre" placeholder="Tu nombre" texto={nombre} alCambiar={alCambiar(setNombre)} />
      <Campo
        etiqueta="Correo electrónico"
        placeholder="tucorreo@ejemplo.com"
        tipo="correo"
        texto={correo}
        alCambiar={alCambiar(setCorreo)}
      />
      <Campo
        etiqueta="Contraseña"
        placeholder={`Mínimo ${CLAVE_MINIMA} caracteres`}
        tipo="clave"
        texto={clave}
        alCambiar={alCambiar(setClave)}
      />
      <Campo
        etiqueta="Confirmar contraseña"
        placeholder="Repite tu contraseña"
        tipo="clave"
        texto={confirmacion}
        alCambiar={alCambiar(setConfirmacion)}
      />
      {error && <Aviso tipo="alerta" titulo={error} />}
      <Text style={{ color: c.textoSuave, textAlign: 'center' }}>
        ¿Ya tienes cuenta?{' '}
        <Link href="/" dismissTo style={{ color: c.primario, fontWeight: '700' }}>
          Inicia sesión
        </Link>
      </Text>
    </Pantalla>
  );
}
