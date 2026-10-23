import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo } from '@/components/ui';
import { recuperarContrasena } from '@/services/authService';
import { useColores } from '@/theme/colores';
import { correoValido } from '@/utils/validacion';

export default function RecuperarClave() {
  const c = useColores();
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const alCambiarCorreo = (t: string) => {
    setCorreo(t);
    setError(null);
  };

  const enviar = async () => {
    if (!correo.trim()) {
      setError('Por favor ingresa tu correo electrónico.');
      return;
    }
    if (!correoValido(correo)) {
      setError('El formato del correo electrónico no es válido.');
      return;
    }

    setEnviando(true);
    setError(null);
    const { exito, error: fallo } = await recuperarContrasena(correo);
    setEnviando(false);

    if (fallo) {
      setError(fallo);
    } else if (exito) {
      setEnviado(true);
    }
  };

  return (
    <Pantalla
      pie={
        enviado ? (
          <Boton titulo="Volver al inicio de sesión" onPress={() => router.replace('/')} />
        ) : (
          <Boton titulo="Recuperar contraseña" onPress={enviar} cargando={enviando} />
        )
      }
    >
      <Text style={{ color: c.textoSuave }}>
        Ingresa el correo asociado a tu cuenta para enviarte un enlace de recuperación.
      </Text>

      {enviado ? (
        <Aviso
          tipo="info"
          titulo="Correo enviado"
          detalle={`Hemos enviado un enlace a ${correo}. Revisa tu bandeja de entrada o la carpeta de spam para restablecer tu contraseña.`}
        />
      ) : (
        <Campo
          etiqueta="Correo electrónico"
          placeholder="tucorreo@ejemplo.com"
          tipo="correo"
          texto={correo}
          alCambiar={alCambiarCorreo}
        />
      )}

      {error && <Aviso tipo="alerta" titulo={error} />}

      <Text style={{ color: c.textoSuave, textAlign: 'center' }}>
        ¿Recordaste tu contraseña?{' '}
        <Link href="/" dismissTo style={{ color: c.primario, fontWeight: '700' }}>
          Inicia sesión
        </Link>
      </Text>
    </Pantalla>
  );
}
