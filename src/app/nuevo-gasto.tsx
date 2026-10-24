import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Pantalla } from '@/components/Pantalla';
import { Aviso, Boton, Campo, Interruptor, Opciones, Tarjeta } from '@/components/ui';
import { useSesion } from '@/context/sesion';
import { Categoria, categorias } from '@/data/maqueta';
import { agregarGasto, EstadoGasto } from '@/services/gastoService';
import { agregarRecurrente } from '@/services/recurrenteService';
import { espacio, useColores } from '@/theme/colores';
import { desglosarFecha } from '@/utils/fechas';
import { formatearFechaHoy } from '@/utils/formato';
import { parsearMonto } from '@/utils/validacion';

const CLAVES_CATEGORIAS = Object.keys(categorias) as Categoria[];
const OPCIONES_CATEGORIAS = CLAVES_CATEGORIAS.map((cat) => ({ titulo: categorias[cat].nombre }));
const OPCIONES_ESTADO = [
  { titulo: 'Pagado', detalle: 'Se descuenta del saldo' },
  { titulo: 'Pendiente', detalle: 'No afecta el saldo aún' },
];
const OPCIONES_RECURRENTES = [{ titulo: 'Semanal' }, { titulo: 'Quincenal' }, { titulo: 'Mensual' }];
const VALORES_RECURRENTES = ['Semanal', 'Quincenal', 'Mensual'];

export default function NuevoGasto() {
  const c = useColores();
  const { usuario } = useSesion();
  const params = useLocalSearchParams<{ recurrente?: string }>();

  const [monto, setMonto] = useState('');
  const [nombre, setNombre] = useState('');
  const [categoriaIdx, setCategoriaIdx] = useState(0);
  const [fecha, setFecha] = useState(formatearFechaHoy());
  const [estadoIdx, setEstadoIdx] = useState(0);
  const [esRecurrente, setEsRecurrente] = useState(params.recurrente === '1');
  const [recurrenteIdx, setRecurrenteIdx] = useState(2);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const manejarCambioMonto = (textoNuevo: string) => {
    const limpio = textoNuevo.replace(/,/g, '.').replace(/[^\d.]/g, '');
    const partes = limpio.split('.');
    if (partes.length > 2) return;
    if (partes[1] && partes[1].length > 2) return;
    setMonto(limpio);
    setError(null);
  };

  const guardar = async () => {
    setError(null);

    const montoNum = parsearMonto(monto);
    if (montoNum === null) {
      setError('Ingresa un monto válido mayor a cero.');
      return;
    }

    if (!nombre.trim()) {
      setError('Ingresa el nombre o concepto del gasto.');
      return;
    }

    if (!fecha.trim()) {
      setError('Ingresa la fecha del gasto.');
      return;
    }

    if (!usuario) {
      setError('Tu sesión expiró. Vuelve a iniciar sesión.');
      return;
    }

    setGuardando(true);
    const estado: EstadoGasto = estadoIdx === 0 ? 'pagado' : 'pendiente';
    const categoria = CLAVES_CATEGORIAS[categoriaIdx];
    const recurrente = esRecurrente ? VALORES_RECURRENTES[recurrenteIdx] : undefined;

    const { error: falloGasto } = await agregarGasto(usuario.uid, {
      nombre: nombre.trim(),
      monto: montoNum,
      categoria,
      fecha: fecha.trim(),
      estado,
      recurrente,
    });

    if (falloGasto) {
      setGuardando(false);
      setError(falloGasto);
      return;
    }

    // Si se marcó como recurrente, guardarlo en la colección de recurrentes
    if (esRecurrente) {
      const des = desglosarFecha(fecha);
      const dia = des ? des.dia : new Date().getDate();
      const detalle =
        recurrente === 'Semanal'
          ? 'Semanal'
          : `${recurrente} · día ${dia}`;

      await agregarRecurrente(usuario.uid, {
        nombre: nombre.trim(),
        monto: montoNum,
        categoria,
        detalle,
        activo: true,
        frecuencia: recurrente,
        dia,
      });
    }

    setGuardando(false);
    router.back();
  };

  return (
    <Pantalla
      pie={
        <Boton
          titulo="Guardar gasto"
          variante="exito"
          onPress={guardar}
          cargando={guardando}
        />
      }
    >
      <Campo
        etiqueta="Monto"
        prefijo="$"
        placeholder="0.00"
        tipo="numero"
        texto={monto}
        alCambiar={manejarCambioMonto}
      />
      <Campo
        etiqueta="Nombre del gasto"
        placeholder="Ej. Supermercado"
        texto={nombre}
        alCambiar={(t) => {
          setNombre(t);
          setError(null);
        }}
      />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Categoría</Text>
        <Opciones
          columnas
          seleccionada={categoriaIdx}
          alElegir={(i) => setCategoriaIdx(i)}
          opciones={OPCIONES_CATEGORIAS}
        />
      </View>

      <Campo
        etiqueta="Fecha"
        texto={fecha}
        alCambiar={(t) => {
          setFecha(t);
          setError(null);
        }}
      />

      <View style={{ gap: espacio.sm }}>
        <Text style={{ color: c.texto, fontWeight: '600' }}>Estado</Text>
        <Opciones
          seleccionada={estadoIdx}
          alElegir={(i) => setEstadoIdx(i)}
          opciones={OPCIONES_ESTADO}
        />
      </View>

      <Tarjeta estilo={{ gap: espacio.md }}>
        <Interruptor
          titulo="Gasto recurrente"
          detalle="Ej. recibo de luz, internet, cuota mensual"
          activo={esRecurrente}
          alCambiar={(v) => setEsRecurrente(v)}
        />
        <View style={{ gap: espacio.xs }}>
          <Boton
            titulo={esRecurrente ? 'Desactivar recurrencia' : 'Activar como recurrente'}
            variante={esRecurrente ? 'peligro' : 'secundario'}
            onPress={() => setEsRecurrente(!esRecurrente)}
          />
        </View>
        {esRecurrente && (
          <View style={{ gap: espacio.sm }}>
            <Text style={{ color: c.textoSuave, fontSize: 12 }}>Se repite</Text>
            <Opciones
              columnas
              seleccionada={recurrenteIdx}
              alElegir={(i) => setRecurrenteIdx(i)}
              opciones={OPCIONES_RECURRENTES}
            />
          </View>
        )}
        <Text style={{ color: c.textoSuave, fontSize: 12 }}>
          Cada período se creará en la misma fecha. Si el monto cambia (como la luz), lo ajustas al pagarlo.
        </Text>
      </Tarjeta>

      {error && <Aviso tipo="peligro" titulo={error} />}

      <Text style={{ color: c.textoSuave, fontSize: 12 }}>Todos los campos son obligatorios.</Text>
    </Pantalla>
  );
}
