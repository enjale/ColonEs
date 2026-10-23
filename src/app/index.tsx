import { Link, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Boton, Campo } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { espacio, useColores } from '@/theme/colores';
import { validarInicioSesion } from '@/utils/validacion';

export default function IniciarSesion() {
  const c = useColores();
  const { usuario, perfil, cargando, iniciarSesion } = useSesion();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const sesionRevisada = useRef(false);

  // Solo al abrir la app: si quedó una sesión guardada, entrar directo
  // (a configurar el salario si el perfil financiero aún no está listo)
  useEffect(() => {
    if (cargando || sesionRevisada.current) return;
    sesionRevisada.current = true;
    if (usuario) router.replace(perfil ? '/inicio' : '/bienvenida/salario');
  }, [cargando, usuario, perfil]);

  const entrar = async () => {
    const invalido = validarInicioSesion(correo, clave);
    if (invalido) {
      setError(invalido);
      return;
    }
    setEnviando(true);
    const { error: fallo, tienePerfil } = await iniciarSesion(correo, clave);
    setEnviando(false);
    if (fallo) {
      setError(fallo);
      setClave('');
    } else {
      setError(null);
      router.replace(tienePerfil ? '/inicio' : '/bienvenida/salario');
    }
  };

  if (cargando) {
    return (
      <View style={[styles.cargando, { backgroundColor: c.fondo }]}>
        <ActivityIndicator size="large" color={c.primario} />
      </View>
    );
  }

  return (
    <Pantalla conAreaSuperior estiloContenido={styles.contenido}>
      {/* ₡ grande de fondo, solo decorativo */}
      <Text style={[styles.marcaAgua, { color: c.primarioSuave }]} pointerEvents="none" accessible={false}>
        ₡
      </Text>

      <View style={styles.marca}>
        <Text style={[styles.marcaSimbolo, { color: c.primario }]}>₡</Text>
        <Text style={[styles.marcaNombre, { color: c.texto }]}>colón-es</Text>
      </View>

      <View style={styles.cuerpo}>
        <View style={{ gap: espacio.sm }}>
          <Text style={[styles.titulo, { color: c.texto }]}>Inicia sesión</Text>
          <Text style={{ color: c.textoSuave, fontSize: 15 }}>Usa el correo con el que te registraste.</Text>
        </View>

        <View style={{ gap: espacio.xl }}>
          <Campo
            linea
            etiqueta="Correo"
            placeholder="tucorreo@ejemplo.com"
            tipo="correo"
            texto={correo}
            alCambiar={(t) => {
              setCorreo(t);
              setError(null);
            }}
          />
          <Campo
            linea
            etiqueta="Contraseña"
            tipo="clave"
            texto={clave}
            alCambiar={(t) => {
              setClave(t);
              setError(null);
            }}
          />
          <View style={{ alignItems: 'flex-end', marginTop: -espacio.md }}>
            <Link href={'/recuperar' as any} style={{ color: c.primario, fontSize: 14, fontWeight: '600' }}>
              ¿Olvidaste tu contraseña?
            </Link>
          </View>
        </View>

        <View style={{ gap: espacio.md }}>
          {error && <Text style={{ color: c.peligro, fontSize: 14 }}>{error}</Text>}
          <Boton titulo="Entrar" onPress={entrar} cargando={enviando} />
        </View>
      </View>

      <Text style={{ color: c.textoSuave, fontSize: 15 }}>
        ¿Primera vez aquí?{' '}
        <Link href="/registro" style={{ color: c.primario, fontWeight: '700' }}>
          Crea tu cuenta
        </Link>
      </Text>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  cargando: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  contenido: { flexGrow: 1, paddingHorizontal: 28, gap: 0, overflow: 'hidden' },
  marcaAgua: { position: 'absolute', top: -40, right: -70, fontSize: 320, fontWeight: '800', opacity: 0.55 },
  marca: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  marcaSimbolo: { fontSize: 22, fontWeight: '800' },
  marcaNombre: { fontSize: 17, fontWeight: '700', letterSpacing: 0.3 },
  cuerpo: { flex: 1, justifyContent: 'center', gap: 40, paddingVertical: 48 },
  titulo: { fontSize: 34, fontWeight: '800', letterSpacing: -0.8 },
});
